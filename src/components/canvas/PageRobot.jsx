import React, { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import { useReducedMotion } from "framer-motion";

import { clamp } from "../../utils/lineFollower";
import { driveAlong, makeTrack } from "../../utils/pageTrack";
import RobotModel, { WHEEL_RADIUS } from "./RobotModel";

// The size of the little stage around the robot, in pixels. It moves over the page with the robot.
const STAGE = 520;
// The robot model is 22 cm long, and its middle is a little in front of zero.
const LENGTH = 22;
const MIDDLE = 0.8;
// The robot keeps to this height of the screen.
const EYE = 0.57;
// The line is drawn in pieces, so only the piece under the robot is painted again.
const PIECE = 50;

const COLORS = ["#2dd4bf", "#38bdf8", "#a78bfa", "#f472b6", "#fb923c", "#fbbf24"].map((color) => new THREE.Color(color));
const COLOR_LENGTH = 900;
const colorAt = (s, target = new THREE.Color()) => {
  const place = (Math.max(0, s) / COLOR_LENGTH) % COLORS.length;
  const from = Math.floor(place);
  return target.copy(COLORS[from]).lerp(COLORS[(from + 1) % COLORS.length], place - from);
};

// The page scrolls inside #root, not in the window.
const scroller = () => document.getElementById("root");

const measure = (page) => {
  const top = page.getBoundingClientRect().top;
  const width = page.clientWidth;
  const view = scroller().clientHeight;
  const tall = width < view;
  const sections = [...page.querySelectorAll("section")].filter((section) => section.querySelector(":scope > .hash-span"));
  if (!sections.length || !width) return null;

  // The free margin next to the text.
  const box = sections[0].getBoundingClientRect();
  const margin = box.left - page.getBoundingClientRect().left + parseFloat(window.getComputedStyle(sections[0]).paddingLeft);
  const lane = Math.min(margin / 2, 90);
  const size = clamp(margin * 1.02, 36, 104);
  return {
    width,
    height: page.scrollHeight,
    size,
    crossSize: clamp(size * 1.35, 60, 116),
    heroSize: tall ? Math.min(width * 0.62, 300) : clamp(view * 0.36, 180, 330),
    view,
    track: makeTrack({
      start: { x: width * (tall ? 0.44 : 0.5 + clamp(0.09 + (width / view - 1.6) * 0.17, 0.09, 0.2)), y: view * EYE },
      // On a phone the first turn comes early, above the text on the first screen.
      crossings: sections.map((section, i) => (tall && !i ? view * 0.715 : section.getBoundingClientRect().top - top + 10)),
      left: margin - lane,
      right: width - margin + lane,
      end: page.scrollHeight - view * 0.4,
      sway: Math.min(margin * 0.09, 12),
      bend: tall ? 26 : 46,
    }),
  };
};

const shadowTexture = () => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 64;
  const ink = canvas.getContext("2d");
  const dark = ink.createRadialGradient(32, 32, 0, 32, 32, 32);
  dark.addColorStop(0, "rgba(255,255,255,0.9)");
  dark.addColorStop(0.5, "rgba(255,255,255,0.45)");
  dark.addColorStop(1, "rgba(255,255,255,0)");
  ink.fillStyle = dark;
  ink.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(canvas);
};

const smooth = (t) => t * t * (3 - 2 * t);

const Robot = ({ layout, stage, pieces, hop }) => {
  const { invalidate } = useThree();
  const body = useRef(null);
  const model = useRef(null);
  const nose = useRef(null);
  const texture = useMemo(shadowTexture, []);
  const robot = useRef({ s: 0, way: 1, heading: Math.PI / 2, speed: 0, turn: 0, placed: false }).current;
  const paint = useMemo(() => new THREE.Color(), []);
  // Seen from above, with height drawn upwards. So the floor is exactly the page, and it stays on its line.
  const lean = useMemo(() => new THREE.Matrix4().set(1, 0, 0, 0, 0, 1, 0, 0, 0, -0.5, 1, 0, 0, 0, 0, 1), []);

  // The page can change its height, for example when a picture loads. The robot keeps its height on the page.
  const before = useRef(layout);
  if (before.current !== layout) {
    robot.s = layout.track.reach(before.current.track.at(robot.s).y);
    before.current = layout;
  }

  useEffect(() => {
    const wake = () => invalidate();
    const root = scroller();
    wake();
    root.addEventListener("scroll", wake, { passive: true });
    return () => {
      root.removeEventListener("scroll", wake);
      document.documentElement.style.removeProperty("--robot-out");
    };
  }, [layout, invalidate]);

  useEffect(() => {
    hop.current.wake = invalidate;
  }, [hop, invalidate]);

  useFrame((_, delta) => {
    // While the visitor leaves this page, one more frame can come after the robot is gone.
    if (!stage.current || !body.current || !model.current) return;
    const dt = Math.min(delta, 0.04);
    const { track, view } = layout;
    const top = scroller().scrollTop;
    const goal = track.reach(top + view * EYE);

    // After a big jump it does not drive the whole way: it comes in from the edge of the screen.
    const { y: now } = track.at(robot.s);
    if (now < top - 90) robot.s = track.reach(top - 80);
    else if (now > top + view + 90) robot.s = Math.max(0, track.reach(top + view + 80));
    if (!robot.placed) {
      robot.placed = true;
      robot.s = goal;
      robot.heading = track.heading(goal, 20);
    }

    const place = track.at(robot.s);
    const small = layout.size + (layout.crossSize - layout.size) * place.cross;
    const size = small + (layout.heroSize - small) * (1 - smooth(clamp(robot.s / (view * 0.5))));
    const moving = driveAlong(robot, track, goal, size, dt);
    const spot = track.at(robot.s);

    // The big robot of the first screen hands over to this one.
    const out = smooth(clamp((top / view - 0.015) / 0.09));
    document.documentElement.style.setProperty("--robot-out", out.toFixed(3));
    stage.current.style.opacity = out;
    stage.current.style.visibility = out > 0 ? "visible" : "hidden";
    stage.current.style.transform = `translate3d(${(spot.x - STAGE / 2).toFixed(2)}px, ${(spot.y - STAGE / 2).toFixed(2)}px, 0)`;
    hop.current.spot = { ...spot, size };

    const scale = size / LENGTH;
    const jump = clamp((performance.now() - hop.current.at) / 520);
    const up = jump < 1 ? Math.sin(jump * Math.PI) : 0;
    body.current.position.y = up * size * 0.6;
    body.current.rotation.y = Math.PI / 2 - robot.heading;
    body.current.scale.setScalar(scale);
    nose.current.parent.rotation.y = body.current.rotation.y;
    nose.current.parent.scale.setScalar(scale);
    // Each wheel turns with the way it really makes.
    const roll = robot.speed * robot.way;
    model.current.wheels.forEach((wheel, i) => {
      const side = (i ? -1 : 1) * robot.turn * 6.7 * scale;
      wheel.rotation.x += ((roll - side) / (WHEEL_RADIUS * scale)) * dt;
    });
    const bend = robot.turn;
    model.current.showSensors([bend < -1.2, Math.abs(bend) < 3, bend > 1.2]);
    nose.current.material.color.copy(colorAt(robot.s, paint));

    // The line lights up behind the robot.
    pieces.current.forEach((piece) => {
      if (!piece) return;
      const from = Number(piece.dataset.from);
      const length = Number(piece.dataset.length);
      const lit = Math.round(clamp(robot.s - from, 0, length));
      if (piece.lit === lit) return;
      piece.lit = lit;
      piece.style.visibility = lit ? "visible" : "hidden";
      piece.style.strokeDasharray = lit >= length ? "none" : `${lit} ${length + 10}`;
    });

    if (moving || jump < 1) invalidate();
  });

  return (
    <>
      <ambientLight intensity={0.35} />
      <directionalLight position={[-300, 500, 200]} intensity={1.5} color="#fff4e6" />
      <directionalLight position={[300, 250, -300]} intensity={0.8} color="#a78bfa" />
      <Environment resolution={64} frames={1}>
        <Lightformer form="rect" intensity={2.4} position={[-5, 8, 4]} scale={[8, 6, 1]} color="#ffffff" target={[0, 0, 0]} />
        <Lightformer form="rect" intensity={2} position={[8, 4, -4]} scale={[5, 8, 1]} color="#8b5cf6" target={[0, 0, 0]} />
      </Environment>
      <group>
        <mesh rotation-x={-Math.PI / 2} position={[0, 0.02, 1]} renderOrder={-2}>
          <planeGeometry args={[24, 34]} />
          <meshBasicMaterial map={texture} color="#02030a" transparent depthWrite={false} />
        </mesh>
        <mesh ref={nose} rotation-x={-Math.PI / 2} position={[0, 0.04, 11]} renderOrder={-1}>
          <planeGeometry args={[17, 17]} />
          <meshBasicMaterial map={texture} transparent depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
        </mesh>
      </group>
      <group matrixAutoUpdate={false} matrix={lean}>
        <group ref={body}>
          <group position-z={-MIDDLE}>
            <RobotModel ref={model} />
          </group>
        </group>
      </group>
    </>
  );
};

const makePieces = ({ points }) => {
  const pieces = [];
  for (let i = 0; i < points.length - 1; i += PIECE) {
    const part = points.slice(i, i + PIECE + 1);
    const first = part[0];
    const last = part[part.length - 1];
    pieces.push({
      d: `M${part.map(({ x, y }) => `${x.toFixed(1)} ${y.toFixed(1)}`).join("L")}`,
      from: first.s,
      length: last.s - first.s,
      color: `#${colorAt((first.s + last.s) / 2).getHexString()}`,
    });
  }
  return pieces;
};

// My line follower robot, following the visitor down the page. The line lies behind the content,
// and the robot never takes a click away from it.
const PageRobot = () => {
  const still = useReducedMotion();
  const trackLayer = useRef(null);
  const stage = useRef(null);
  const pieces = useRef([]);
  const hop = useRef({ at: -1e6, spot: null, wake: null });
  const [layout, setLayout] = useState(null);

  useEffect(() => {
    if (still) return undefined;
    const page = trackLayer.current.parentElement;
    let frame = 0;
    const update = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => setLayout(measure(page)));
    };
    const observer = new ResizeObserver(update);
    observer.observe(page);
    observer.observe(scroller());
    update();
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [still]);

  // A click on the robot makes it jump, as on the first screen.
  useEffect(() => {
    if (still) return undefined;
    const page = trackLayer.current.parentElement;
    const press = (event) => {
      const { spot, wake } = hop.current;
      if (!spot || !wake || event.target.closest("a, button, input, textarea, select, label")) return;
      if (stage.current?.style.visibility !== "visible") return;
      const { left, top } = page.getBoundingClientRect();
      if (Math.hypot(event.clientX - left - spot.x, event.clientY - top - spot.y) > Math.max(28, spot.size * 0.6)) return;
      hop.current.at = performance.now();
      wake();
    };
    page.addEventListener("click", press);
    return () => page.removeEventListener("click", press);
  }, [still]);

  const drawn = useMemo(() => (layout ? makePieces(layout.track) : []), [layout]);
  const end = layout && layout.track.points[layout.track.points.length - 1];
  const thick = layout ? clamp(layout.size * 0.065, 3, 6) : 4;

  return (
    <>
      <div ref={trackLayer} className="absolute inset-0 z-[5] overflow-clip pointer-events-none" aria-hidden="true">
        {layout && !still && (
          <svg key={`${layout.width} ${layout.height}`} className="page-track" width={layout.width} height={layout.height} fill="none" strokeLinejoin="round">
            {drawn.map(({ d, from, length, color }, i) => (
              <g key={i} className={from < layout.view * 0.45 ? "page-track-start" : undefined}>
                <path d={d} stroke="#aaa6c3" strokeOpacity="0.2" strokeWidth={thick} />
                <g
                  ref={(node) => {
                    pieces.current[i] = node;
                  }}
                  data-from={from}
                  data-length={length}
                  stroke={color}
                  style={{ visibility: "hidden" }}
                >
                  <path d={d} strokeOpacity="0.16" strokeWidth={thick * 4} />
                  <path d={d} strokeWidth={thick} />
                </g>
              </g>
            ))}
            <circle cx={end.x} cy={end.y} r={thick * 3.4} stroke="#aaa6c3" strokeOpacity="0.5" strokeWidth="2" />
            <circle cx={end.x} cy={end.y} r={thick * 1.3} fill="#fff" />
          </svg>
        )}
      </div>
      <div className="absolute inset-0 z-[55] overflow-clip pointer-events-none" aria-hidden="true">
        {layout && !still && (
          <div ref={stage} className="page-robot absolute left-0 top-0" style={{ width: STAGE, height: STAGE, visibility: "hidden" }}>
            <Canvas
              orthographic
              dpr={[1, 2]}
              frameloop="demand"
              camera={{ position: [0, 600, 0], up: [0, 0, -1], zoom: 1, near: 1, far: 1400 }}
              gl={{ antialias: true, alpha: true }}
              resize={{ scroll: false }}
              style={{ pointerEvents: "none" }}
            >
              <Robot layout={layout} stage={stage} pieces={pieces} hop={hop} />
            </Canvas>
          </div>
        )}
      </div>
    </>
  );
};

export default PageRobot;
