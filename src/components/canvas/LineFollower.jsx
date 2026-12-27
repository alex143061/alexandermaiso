import React, { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import { useInView, useReducedMotion } from "framer-motion";

import { angleBetween, clamp, createFollower, distanceToLine, driveFollower } from "../../utils/lineFollower";
import RobotModel, { AXLE_Z, SENSOR_X, SENSOR_Z, WHEEL_RADIUS } from "./RobotModel";

// The robot is made in centimeters. One unit in this scene is ten of them.
const SCALE = 0.1;
const SPEED = 2.5;
const RUSH = 5.5;

// The line, in units: distance between two points, and how much of it is kept and planned.
const GAP = 0.14;
const TAIL = 26;
const AHEAD = 11;
const SHARPEST = 1 / 2.3;
const MAX_POINTS = Math.ceil((TAIL + AHEAD) / GAP) + 40;

// The visitor leads for this long after the last move or tap. Then the robot wanders by itself.
const MOUSE_MS = 3500;
const TAP_MS = 5000;

// The colors of the sections on the page, in order, repeated along the line.
const COLORS = ["#2dd4bf", "#38bdf8", "#a78bfa", "#f472b6", "#fb923c", "#fbbf24"];
const COLOR_LENGTH = 5;

const smooth = (from, to, rate, dt) => from + (to - from) * (1 - Math.exp(-rate * dt));

// Plans the line from its last fixed point towards `aim`, never sharper than the robot can turn.
const planLine = (start, aim) => {
  const points = [];
  let { x, y, heading, s } = start;
  while (points.length * GAP < AHEAD) {
    const left = Math.hypot(aim.x - x, aim.y - y);
    if (left < GAP) break;
    heading += clamp(angleBetween(heading, Math.atan2(aim.y - y, aim.x - x)), -SHARPEST * GAP, SHARPEST * GAP);
    x += Math.cos(heading) * GAP;
    y += Math.sin(heading) * GAP;
    s += GAP;
    points.push({ x, y, heading, s });
  }
  return points;
};

// A flat ribbon on the floor. `across` holds the place and the strength of each vertex in a row.
const makeRibbon = (across) => {
  const row = across.length;
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(new Float32Array(MAX_POINTS * row * 3), 3).setUsage(THREE.DynamicDrawUsage));
  geometry.setAttribute("color", new THREE.BufferAttribute(new Float32Array(MAX_POINTS * row * 4), 4).setUsage(THREE.DynamicDrawUsage));
  const index = [];
  for (let i = 0; i < MAX_POINTS - 1; i += 1) {
    for (let j = 0; j < row - 1; j += 1) {
      const a = i * row + j;
      index.push(a, a + 1, a + row, a + 1, a + row + 1, a + row);
    }
  }
  geometry.setIndex(index);

  const draw = (points, styleOf) => {
    const position = geometry.attributes.position.array;
    const color = geometry.attributes.color.array;
    const count = Math.min(points.length, MAX_POINTS);
    for (let i = 0; i < count; i += 1) {
      const point = points[i];
      const [r, g, b, alpha] = styleOf(point);
      for (let j = 0; j < row; j += 1) {
        const at = i * row + j;
        position[at * 3] = point.x + Math.sin(point.heading) * across[j].at;
        position[at * 3 + 1] = 0;
        position[at * 3 + 2] = point.y - Math.cos(point.heading) * across[j].at;
        color[at * 4] = r;
        color[at * 4 + 1] = g;
        color[at * 4 + 2] = b;
        color[at * 4 + 3] = alpha * across[j].alpha;
      }
    }
    geometry.attributes.position.needsUpdate = true;
    geometry.attributes.color.needsUpdate = true;
    geometry.setDrawRange(0, Math.max(0, count - 1) * (row - 1) * 6);
  };
  return { geometry, draw };
};

const floorShader = {
  transparent: true,
  depthWrite: false,
  uniforms: { center: { value: new THREE.Vector2() }, tint: { value: new THREE.Color("#a5a0ff") } },
  vertexShader: `
    varying vec2 spot;
    void main() {
      vec4 world = modelMatrix * vec4(position, 1.0);
      spot = world.xz;
      gl_Position = projectionMatrix * viewMatrix * world;
    }`,
  // The floor is a giant circuit board. Every cell joins the middles of its sides with copper
  // lines: straight, or with a cut corner. Some lines end in a pad. It fades out around the robot.
  fragmentShader: `
    uniform vec2 center;
    uniform vec3 tint;
    varying vec2 spot;

    float chance(vec2 cell) { return fract(sin(dot(cell, vec2(127.1, 311.7))) * 43758.5453); }

    float line(vec2 p, vec2 a, vec2 b) {
      vec2 along = b - a;
      return length(p - a - along * clamp(dot(p - a, along) / dot(along, along), 0.0, 1.0));
    }

    float corner(vec2 p) {
      return min(line(p, vec2(0.0, 0.5), vec2(0.0, 0.22)), min(line(p, vec2(0.0, 0.22), vec2(0.22, 0.0)), line(p, vec2(0.22, 0.0), vec2(0.5, 0.0))));
    }

    void main() {
      vec2 place = spot / 1.5;
      vec2 cell = floor(place);
      vec2 p = fract(place) - 0.5;
      float kind = chance(cell);
      float soft = max(length(fwidth(place)), 0.0001);
      float copper;
      float pad = 0.0;
      if (kind < 0.36) {
        copper = min(corner(p), corner(-p));
      } else if (kind < 0.72) {
        copper = min(corner(vec2(-p.x, p.y)), corner(vec2(p.x, -p.y)));
      } else if (kind < 0.86) {
        copper = min(abs(p.x), abs(p.y));
      } else {
        vec2 q = abs(p);
        q = q.x > q.y ? q : q.yx;
        copper = line(q, vec2(0.5, 0.0), vec2(0.3, 0.0));
        float ring = abs(length(q - vec2(0.24, 0.0)) - 0.05);
        pad = 1.0 - smoothstep(0.012, 0.012 + soft, ring);
      }
      float trace = 1.0 - smoothstep(0.009, 0.009 + soft, copper);
      float fade = 1.0 - smoothstep(1.0, 12.0, distance(spot, center));
      gl_FragColor = vec4(tint, (trace * 0.2 + pad * 0.6) * fade * fade);
    }`,
};

const makeLight = (inner) => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 128;
  const ink = canvas.getContext("2d");
  const light = ink.createRadialGradient(64, 64, 0, 64, 64, 64);
  light.addColorStop(0, `rgba(255,255,255,${inner})`);
  light.addColorStop(0.35, `rgba(255,255,255,${inner * 0.4})`);
  light.addColorStop(1, "rgba(255,255,255,0)");
  ink.fillStyle = light;
  ink.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(canvas);
};

// How the robot is framed. `away`: distance of the camera. `right` and `down`: where the robot
// stands, as a part of the screen from its middle. `home` and `sway`: where it wanders.
const FRAMES = {
  wide: { away: 9.4, right: 0.09, down: 0.07, home: Math.PI * 0.62, sway: 1, follow: 2.6 },
  tall: { away: 15, right: -0.06, down: 0.04, home: Math.PI * 0.54, sway: 0.55, follow: 4 },
};

// The middle of the robot is a little in front of its axle.
const MIDDLE = 0.4;

const Scene = ({ lead, still, portrait }) => {
  const { camera, invalidate, size } = useThree();
  const frame = portrait ? FRAMES.tall : FRAMES.wide;
  const body = useRef(null);
  const robot = useRef(null);
  const floor = useRef(null);
  const shadow = useRef(null);
  const tip = useRef(null);
  const ring = useRef(null);
  const nose = useRef(null);
  const under = useRef(null);

  const palette = useMemo(() => COLORS.map((color) => new THREE.Color(color)), []);
  const { core, glow, light, dark } = useMemo(
    () => ({
      core: makeRibbon([{ at: 0.115, alpha: 1 }, { at: -0.115, alpha: 1 }]),
      glow: makeRibbon([{ at: 0.8, alpha: 0 }, { at: 0.26, alpha: 0.38 }, { at: 0, alpha: 1 }, { at: -0.26, alpha: 0.38 }, { at: -0.8, alpha: 0 }]),
      light: makeLight(1),
      dark: makeLight(0.95),
    }),
    []
  );

  const world = useMemo(() => {
    const heading = Math.PI * 0.62;
    const reach = (SENSOR_Z - AXLE_Z) * SCALE;
    const follower = createFollower({ x: 0, y: 0, heading, reach, gap: SENSOR_X[0] * SCALE, track: 13.4 * SCALE });
    // The line starts behind the robot, already lit.
    const fixed = [];
    for (let s = -TAIL * 0.6; s < reach + 0.8; s += GAP) {
      fixed.push({ x: Math.cos(heading) * s, y: Math.sin(heading) * s, heading, s });
    }
    return {
      follower,
      fixed,
      ahead: [],
      time: 0,
      // It drives in fast from the back, while the camera waits for it.
      speed: 9,
      eye: { x: Math.cos(heading) * 5, y: Math.sin(heading) * 5 },
      aim: { x: Math.cos(heading) * 7, y: Math.sin(heading) * 7 },
      roll: 0,
    };
  }, []);

  const colorAt = (s, target) => {
    const place = (((s / COLOR_LENGTH) % palette.length) + palette.length) % palette.length;
    const from = Math.floor(place);
    return target.copy(palette[from]).lerp(palette[(from + 1) % palette.length], place - from);
  };

  // One moment in the life of the robot.
  const live = (dt) => {
    const { follower, fixed } = world;
    world.time += dt;
    const now = performance.now();
    const guide = lead.current;
    const leading = guide.spot && now < guide.until;

    // Where the line should go: to the mouse, to the tapped spot, or on a lazy walk to the camera.
    let goal = guide.spot;
    if (!leading) {
      const way = frame.home + (Math.sin(world.time * 0.5) * 1.15 + Math.sin(world.time * 0.23 + 2) * 0.55) * frame.sway;
      goal = { x: follower.x + Math.cos(way) * 8, y: follower.y + Math.sin(way) * 8 };
    }
    // The aim glides next to the robot, so the line bends like a rope and never jumps.
    const rate = leading ? 9 : 2.2;
    world.aim.x = smooth(world.aim.x - follower.x, goal.x - follower.x, rate, dt) + follower.x;
    world.aim.y = smooth(world.aim.y - follower.y, goal.y - follower.y, rate, dt) + follower.y;

    // The part right in front of the sensors is fixed. Everything after it can still bend.
    const noseX = follower.x + Math.cos(follower.heading) * follower.reach;
    const noseY = follower.y + Math.sin(follower.heading) * follower.reach;
    let end = fixed[fixed.length - 1];
    let plan = planLine(end, world.aim);
    while (Math.hypot(end.x - noseX, end.y - noseY) < 0.75 && plan.length) {
      end = plan.shift();
      fixed.push(end);
    }
    world.ahead = plan;
    while (fixed.length && end.s - fixed[0].s > TAIL) fixed.shift();

    const near = [...fixed.slice(-34), ...plan.slice(0, 10)];
    const wanted = plan.length < 4 ? 0.35 : now < guide.rushUntil ? RUSH : SPEED;
    world.speed = smooth(world.speed, wanted, 3, dt);
    driveFollower(follower, (x, y) => distanceToLine(x, y, near), world.speed, dt);

    world.lit = near.reduce(
      (best, point) => {
        const away = Math.hypot(point.x - noseX, point.y - noseY);
        return away < best.away ? { away, s: point.s } : best;
      },
      { away: Infinity, s: 0 }
    ).s;
    // The camera looks a little ahead of the robot. Without that it would always be too late.
    const eyeAhead = MIDDLE + (world.speed / frame.follow) * 0.8;
    world.eye.x = smooth(world.eye.x, follower.x + Math.cos(follower.heading) * eyeAhead, frame.follow, dt);
    world.eye.y = smooth(world.eye.y, follower.y + Math.sin(follower.heading) * eyeAhead, frame.follow, dt);
    world.roll = smooth(world.roll, follower.turn * 0.022, 6, dt);
  };

  const show = (dt) => {
    const { follower, fixed, ahead, eye } = world;
    const now = performance.now();
    const guide = lead.current;
    const hop = clamp((now - guide.hopAt) / 520);
    const jump = hop < 1 ? Math.sin(hop * Math.PI) * 0.62 : 0;

    body.current.position.set(follower.x, jump, follower.y);
    body.current.rotation.set(0, Math.PI / 2 - follower.heading, 0);
    robot.current.wheels.forEach((wheel, i) => {
      wheel.rotation.x += ((i ? follower.right : follower.left) / (WHEEL_RADIUS * SCALE)) * dt;
    });
    robot.current.showSensors(follower.seen.map((amount) => amount > 0.45));
    body.current.children[0].rotation.z = world.roll + Math.sin(hop * Math.PI * 2) * 0.1;

    const points = [...fixed, ...ahead];
    const last = points[points.length - 1];
    const first = points[0];
    const paint = new THREE.Color();
    const fadeAt = (s) => clamp((s - first.s) / 9) ** 1.5;
    core.draw(points, ({ s }) => {
      const lit = clamp((world.lit - s) / 0.35 + 0.5);
      colorAt(s, paint);
      const pale = 0.8 * (1 - lit);
      return [paint.r * lit + pale, paint.g * lit + pale, paint.b * lit + pale, fadeAt(s) * (lit + (1 - lit) * (0.42 + 0.45 * clamp(1 - (last.s - s) / 3)))];
    });
    glow.draw(points, ({ s }) => {
      const lit = clamp((world.lit - s) / 0.5 + 0.5);
      colorAt(s, paint);
      return [paint.r, paint.g, paint.b, fadeAt(s) * lit * 0.55];
    });

    // The spark at the end of the line, with the same pulse as the one in the menu bar.
    const beat = (world.time % 1.6) / 1.6;
    tip.current.position.set(last.x, 0.02, last.y);
    tip.current.children[1].scale.setScalar(0.4 + beat * 1.5);
    tip.current.children[1].material.opacity = (1 - beat) * 0.55;

    const ripple = clamp((now - guide.tapAt) / 700);
    ring.current.visible = ripple < 1;
    ring.current.position.set(guide.tapX ?? 0, 0.015, guide.tapY ?? 0);
    ring.current.scale.setScalar(0.2 + ripple * 2.3);
    ring.current.material.opacity = (1 - ripple) * 0.8;

    colorAt(world.lit, paint);
    const noseX = follower.x + Math.cos(follower.heading) * follower.reach;
    const noseY = follower.y + Math.sin(follower.heading) * follower.reach;
    nose.current.position.set(noseX, 0.05, noseY);
    nose.current.material.color.copy(paint).lerp(new THREE.Color("#ffffff"), 0.45);
    under.current.position.set(follower.x + Math.cos(follower.heading) * 0.5, 0.22, follower.y + Math.sin(follower.heading) * 0.5);
    under.current.color.copy(paint);
    shadow.current.position.set(follower.x + Math.cos(follower.heading) * 0.55, 0.006, follower.y + Math.sin(follower.heading) * 0.55);
    shadow.current.rotation.z = -follower.heading;
    shadow.current.material.opacity = 0.85 * (1 - jump * 0.9);
    floor.current.position.set(eye.x, 0, eye.y);
    floor.current.material.uniforms.center.value.set(eye.x, eye.y);

    // The camera stays on one side of the robot, and leans a little with the mouse.
    world.lean = smooth(world.lean ?? 0, portrait ? 0 : guide.x * 0.3, 2, dt);
    camera.position.set(eye.x + (0.28 + world.lean) * frame.away * 0.5, 0.55 + frame.away * 0.56, eye.y + frame.away * 0.8);
    camera.lookAt(eye.x, 0.55, eye.y);
    camera.updateMatrixWorld();
  };

  useEffect(() => {
    const { width, height } = size;
    // On a wide, low screen the headline takes more of the width, so the robot moves further right.
    const right = portrait ? frame.right : clamp(frame.right + (width / height - 1.6) * 0.17, frame.right, 0.2);
    camera.setViewOffset(width, height, -width * right, -height * frame.down, width, height);
    if (still) invalidate();
  }, [camera, size, frame, portrait, still, invalidate]);

  // With reduced motion the robot stands still on a finished piece of line.
  useEffect(() => {
    if (!still) return;
    for (let i = 0; i < 240; i += 1) live(1 / 60);
    show(0);
    invalidate();
  }, [still]);

  useFrame((_, delta) => {
    if (still) {
      show(0);
      return;
    }
    const dt = Math.min(delta, 0.05);
    const guide = lead.current;
    // The mouse stays on the screen while the floor moves under it, so its spot is found again every time.
    if (guide.screen) {
      const ray = new THREE.Vector3(guide.screen.x, guide.screen.y, 0.5).unproject(camera).sub(camera.position).normalize();
      const reach = ray.y < -0.02 ? Math.min(-camera.position.y / ray.y, 26) : 26;
      const spot = { x: camera.position.x + ray.x * reach, y: camera.position.z + ray.z * reach };
      if (guide.pressed) {
        guide.pressed = false;
        const { follower } = world;
        const middle = new THREE.Vector3(follower.x + Math.cos(follower.heading) * 0.4, 0.55, follower.y + Math.sin(follower.heading) * 0.4);
        const onRobot = new THREE.Ray(camera.position, ray).distanceToPoint(middle) < 0.85;
        if (onRobot) {
          guide.hopAt = performance.now();
        } else {
          Object.assign(guide, { tapAt: performance.now(), tapX: spot.x, tapY: spot.y, rushUntil: performance.now() + 1300 });
        }
      }
      if (guide.tapped) {
        if (!guide.spot) guide.spot = spot;
      } else {
        guide.spot = spot;
      }
    }
    live(dt);
    show(dt);
  });

  return (
    <>
      <ambientLight intensity={0.18} />
      <directionalLight position={[-5, 9, 6]} intensity={1.35} color="#fff4e6" />
      <directionalLight position={[7, 4, -6]} intensity={0.9} color="#a78bfa" />
      <Environment resolution={128} frames={1}>
        <Lightformer form="rect" intensity={2} position={[-6, 8, 6]} scale={[8, 5, 1]} color="#ffffff" target={[0, 0, 0]} />
        <Lightformer form="rect" intensity={2.2} position={[9, 3, -4]} scale={[4, 9, 1]} color="#8b5cf6" target={[0, 0, 0]} />
        <Lightformer form="rect" intensity={2.2} position={[-9, 2, -6]} scale={[4, 8, 1]} color="#2dd4bf" target={[0, 0, 0]} />
        <Lightformer form="rect" intensity={1} position={[0, 10, -8]} scale={[12, 2, 1]} color="#ffb27a" target={[0, 0, 0]} />
      </Environment>

      <mesh ref={floor} rotation-x={-Math.PI / 2} renderOrder={0}>
        <planeGeometry args={[34, 34]} />
        <shaderMaterial args={[floorShader]} />
      </mesh>
      <mesh geometry={glow.geometry} position-y={0.008} frustumCulled={false} renderOrder={1}>
        <meshBasicMaterial vertexColors transparent depthWrite={false} blending={THREE.AdditiveBlending} side={THREE.DoubleSide} toneMapped={false} />
      </mesh>
      <mesh geometry={core.geometry} position-y={0.012} frustumCulled={false} renderOrder={2}>
        <meshBasicMaterial vertexColors transparent depthWrite={false} side={THREE.DoubleSide} toneMapped={false} />
      </mesh>
      <mesh ref={shadow} rotation-x={-Math.PI / 2} renderOrder={3}>
        <planeGeometry args={[3.4, 2.5]} />
        <meshBasicMaterial map={dark} color="#02030a" transparent depthWrite={false} />
      </mesh>

      <group ref={tip}>
        <mesh rotation-x={-Math.PI / 2} renderOrder={4}>
          <circleGeometry args={[0.17, 24]} />
          <meshBasicMaterial color="#ffffff" transparent depthWrite={false} toneMapped={false} />
        </mesh>
        <mesh rotation-x={-Math.PI / 2} renderOrder={4}>
          <circleGeometry args={[0.42, 32]} />
          <meshBasicMaterial color="#ffffff" transparent depthWrite={false} toneMapped={false} />
        </mesh>
      </group>
      <mesh ref={ring} rotation-x={-Math.PI / 2} renderOrder={4} visible={false}>
        <ringGeometry args={[0.86, 1, 48]} />
        <meshBasicMaterial color="#ffffff" transparent depthWrite={false} toneMapped={false} />
      </mesh>
      <sprite ref={nose} scale={1.05} renderOrder={4}>
        <spriteMaterial map={light} transparent depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} opacity={0.7} />
      </sprite>
      <pointLight ref={under} intensity={1.6} distance={3.2} decay={1.6} />

      <group ref={body}>
        <group>
          {/* The robot turns around its axle, so the axle is moved to the middle. */}
          <group position={[0, 0, -AXLE_Z * SCALE]} scale={SCALE}>
            <RobotModel ref={robot} />
          </group>
        </group>
      </group>
    </>
  );
};

// My line follower robot, driving over the first screen by itself. The visitor leads the line
// with the mouse or a tap, and the robot follows it with its three sensors.
const LineFollowerCanvas = ({ playing = true }) => {
  const boxRef = useRef(null);
  const inView = useInView(boxRef);
  const still = useReducedMotion();
  const [portrait, setPortrait] = useState(false);
  const lead = useRef({ screen: null, spot: null, until: 0, tapped: false, pressed: false, x: 0, hopAt: -1e6, tapAt: -1e6, rushUntil: 0 });

  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => {
      setPortrait(entry.contentRect.width < entry.contentRect.height);
    });
    observer.observe(boxRef.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const box = boxRef.current;
    const placeOf = (event) => {
      const { left, top, width, height } = box.getBoundingClientRect();
      return { x: ((event.clientX - left) / width) * 2 - 1, y: 1 - ((event.clientY - top) / height) * 2 };
    };
    const move = (event) => {
      if (event.pointerType !== "mouse") return;
      const screen = placeOf(event);
      if (Math.abs(screen.y) > 1) return;
      Object.assign(lead.current, { screen, x: screen.x, tapped: false, until: performance.now() + MOUSE_MS });
    };
    const press = (event) => {
      const screen = placeOf(event);
      const tapped = event.pointerType !== "mouse";
      Object.assign(lead.current, { screen, pressed: true, tapped, until: performance.now() + (tapped ? TAP_MS : MOUSE_MS) });
      if (tapped) lead.current.spot = null;
    };
    const leave = () => {
      lead.current.until = 0;
    };
    window.addEventListener("pointermove", move, { passive: true });
    box.addEventListener("click", press);
    document.documentElement.addEventListener("pointerleave", leave);
    return () => {
      window.removeEventListener("pointermove", move);
      box.removeEventListener("click", press);
      document.documentElement.removeEventListener("pointerleave", leave);
    };
  }, []);

  return (
    <div ref={boxRef} className="hero-robot absolute inset-0">
      <Canvas
        dpr={[1, 1.75]}
        frameloop={still ? "demand" : inView && playing ? "always" : "never"}
        camera={{ fov: 30, near: 0.1, far: 80 }}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      >
        <Scene lead={lead} still={Boolean(still)} portrait={portrait} />
      </Canvas>
    </div>
  );
};

export default LineFollowerCanvas;
