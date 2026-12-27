import React, { forwardRef, useImperativeHandle, useMemo, useRef } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { mergeBufferGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

// My line follower robot, rebuilt from its photo. Nothing is downloaded: every part is made here.
// All sizes are in centimeters. The robot drives towards +z, and its left side is +x.
export const WHEEL_RADIUS = 3.3;
export const AXLE_Z = -4.2;
export const SENSOR_Z = 11.2;
export const SENSOR_X = [3.5, 0, -3.5];
const WHEEL_X = 6.7;
const PLATE_Y = 4.6;
const UNO = { y: 5.75, z: 2.5 };

const YELLOW = "#ffb800";
const BLACK = "#15161c";
const BOARD_BLUE = "#0b4fa8";
const SILVER = "#d5dae3";

const box = (w, h, d, r = 0.1) => new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2.1, h / 2.1, d / 2.1));
const rod = (radius, height, sides = 20) => new THREE.CylinderGeometry(radius, radius, height, sides);
const wire = (points, radius = 0.13) =>
  new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map((point) => new THREE.Vector3(...point))), 28, radius, 7);

// Moves, turns and colors one part, so that many parts can become a single mesh.
const part = (geometry, color, position = [0, 0, 0], rotation = [0, 0, 0]) => {
  const shape = geometry.index ? geometry.toNonIndexed() : geometry;
  shape.applyMatrix4(
    new THREE.Matrix4().compose(
      new THREE.Vector3(...position),
      new THREE.Quaternion().setFromEuler(new THREE.Euler(...rotation)),
      new THREE.Vector3(1, 1, 1)
    )
  );
  const { r, g, b } = new THREE.Color(color);
  const count = shape.attributes.position.count;
  const colors = new Float32Array(count * 3);
  for (let i = 0; i < count; i += 1) colors.set([r, g, b], i * 3);
  shape.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  shape.deleteAttribute("uv");
  return shape;
};

const merge = (parts) => mergeBufferGeometries(parts);

// The clear plate: wide at the back, with room for the wheels, and narrow at the sensors.
const makePlate = () => {
  const half = [
    [4.4, -9.6], [6.1, -8.6], [6.1, -8], [4.9, -7.6], [4.9, -0.9], [6.1, -0.4], [6.2, 3.2], [4.9, 7.6], [4.6, 9.4],
  ];
  const outline = [...half, ...half.map(([x, z]) => [-x, z]).reverse()].map(([x, z]) => new THREE.Vector2(x, z));
  const plate = new THREE.Shape(outline);
  const slot = (x, z, w, d) => {
    const hole = new THREE.Path();
    hole.moveTo(x - w / 2, z - d / 2);
    hole.lineTo(x - w / 2, z + d / 2);
    hole.lineTo(x + w / 2, z + d / 2);
    hole.lineTo(x + w / 2, z - d / 2);
    plate.holes.push(hole);
  };
  [-4.9, 4.9].forEach((x) => slot(x, 1.9, 0.45, 2.6));
  [-2.6, 0, 2.6].forEach((x) => slot(x, 7.2, 1.5, 0.4));
  const shape = new THREE.ExtrudeGeometry(plate, { depth: 0.3, bevelThickness: 0.05, bevelSize: 0.05, bevelSegments: 1 });
  shape.rotateX(Math.PI / 2);
  shape.translate(0, PLATE_Y, 0);
  return shape;
};

const makePlastics = () => {
  const parts = [];
  const add = (...args) => parts.push(part(...args));

  // Motors under the plate.
  [1, -1].forEach((side) => {
    add(box(1.9, 2.25, 4.4, 0.25), YELLOW, [side * 4.35, WHEEL_RADIUS, -3.7]);
    add(rod(1.05, 1.4), YELLOW, [side * 4.35, WHEEL_RADIUS, -1.1], [Math.PI / 2, 0, 0]);
    add(box(0.4, 1.2, 0.5, 0.08), "#e8eaf0", [side * 4.35, WHEEL_RADIUS, 1.35]);
  });

  // Battery box, with its blue end.
  add(box(8.2, 2.5, 5.4, 0.35), "#959cad", [0, 6, -4.9]);
  add(box(1.3, 2.54, 5.44, 0.35), "#2348b0", [-3.5, 6, -4.9]);
  add(box(8.24, 0.12, 0.2, 0.04), "#7b8293", [0, 6.3, -2.2]);

  // Motor driver: red board, black heat sink and blue screw terminals.
  add(box(4.4, 0.18, 4.4, 0.06), "#c0132c", [0, 7.95, -4.9]);
  add(box(2.5, 2.3, 0.45, 0.08), BLACK, [0, 9.2, -6.3]);
  [-1.05, -0.63, -0.21, 0.21, 0.63, 1.05].forEach((x) => add(box(0.16, 2.3, 1.1, 0.04), BLACK, [x, 9.2, -6.85]));
  add(box(1.9, 1.5, 0.45, 0.06), "#23252e", [0, 8.8, -5.85]);
  [1, -1].forEach((side) => add(box(0.85, 1, 1.1, 0.08), "#1a63d8", [side * 1.8, 8.5, -4.8]));
  add(box(1.6, 1, 0.8, 0.08), "#1a63d8", [-1.1, 8.5, -3.1]);
  add(box(1.6, 0.85, 0.3, 0.04), BLACK, [1.1, 8.4, -2.95]);
  add(rod(0.42, 1.05), BLACK, [0.9, 8.5, -4.2]);
  add(rod(0.42, 0.06), SILVER, [0.9, 9.05, -4.2]);

  // Arduino Uno.
  add(box(6.9, 0.18, 5.4, 0.06), BOARD_BLUE, [0, UNO.y, UNO.z]);
  add(box(1.45, 1.1, 0.95, 0.1), BLACK, [-3, UNO.y + 0.62, UNO.z - 1.75]);
  add(box(3.6, 0.36, 0.8, 0.06), "#101116", [1.1, UNO.y + 0.42, UNO.z + 1.15]);
  [[-0.35, 2.1, -2.45], [2.05, 2.3, -2.45], [-0.1, 1.9, 2.45], [2.2, 1.7, 2.45]].forEach(([x, w, z]) =>
    add(box(w, 0.85, 0.27, 0.04), BLACK, [x, UNO.y + 0.5, UNO.z + z])
  );
  [-1.5, -0.8].forEach((x) => add(rod(0.31, 0.06), BLACK, [x, UNO.y + 0.72, UNO.z + 1.7]));

  // White brackets, and the three sensor boards that look down at the line.
  SENSOR_X.forEach((x) => {
    add(box(2.1, 0.25, 2.6, 0.06), "#f4f6fb", [x, PLATE_Y + 0.42, 9.1]);
    add(box(2.1, 2.3, 0.25, 0.06), "#f4f6fb", [x, PLATE_Y - 0.55, 10.35], [-0.2, 0, 0]);
    add(box(1.5, 3.3, 0.18, 0.05), "#1450ae", [x, 3.35, 10.72], [-0.2, 0, 0]);
    add(box(0.62, 0.62, 0.42, 0.05), "#2f7df0", [x + 0.3, 3.75, 10.85], [-0.2, 0, 0]);
    add(box(0.5, 0.62, 0.16, 0.03), BLACK, [x - 0.36, 3.5, 10.86], [-0.2, 0, 0]);
    add(box(0.75, 0.7, 0.26, 0.04), BLACK, [x, 5.15, 10.3], [-0.2, 0, 0]);
    // The receiver is black, the sender is clear.
    add(rod(0.25, 1.1, 14), "#0c0d12", [x - 0.34, 1.35, SENSOR_Z]);
    add(new THREE.SphereGeometry(0.25, 14, 10), "#0c0d12", [x - 0.34, 0.8, SENSOR_Z]);
    add(rod(0.25, 1.1, 14), "#dfe9f5", [x + 0.34, 1.35, SENSOR_Z]);
    add(new THREE.SphereGeometry(0.25, 14, 10), "#dfe9f5", [x + 0.34, 0.8, SENSOR_Z]);
  });

  // Housing of the ball wheel at the front.
  add(rod(1.45, 0.9, 24), "#e9ecf3", [0, 2.75, 6.6]);

  // Jumper wires. The ribbon between the driver and the Uno makes a tall loop, as on the real one.
  ["#7b45c4", "#9aa3b5", "#f1f3f8", "#1fa35c", "#2c6be0", "#20222b"].forEach((color, i) => {
    const x = 0.45 + i * 0.27;
    add(wire([[x, 8.7, -2.95], [x + 0.5, 12.2, -3.7], [x + 1.4, 14.7, -1.9], [x + 1.3, 12.4, 0.35], [x + 0.55, 8.7, 0.35], [x + 0.35, 6.9, 0.05]]), color);
  });
  [1, -1].forEach((side) =>
    ["#e23a3a", "#20222b"].forEach((color, i) => {
      const x = side * (1.95 + i * 0.3);
      add(wire([[x, 8.8, -4.6 - i * 0.45], [x + side * 1.5, 9.9, -4.1], [side * (5 + i * 0.3), 7.6, -2.9], [side * 5.2, 4.9, -1.6], [side * 4.5, 3.6, 1.35]]), color);
    })
  );
  SENSOR_X.forEach((x, n) =>
    ["#ff7a1a", "#e23a3a", "#6b3f22"].forEach((color, i) => {
      const from = x + (i - 1) * 0.26;
      const to = 0.3 + n * -0.95 + 1.6 - i * 0.27;
      add(wire([[from, 5.4, 10.3], [from * 1.05, 7.3 + i * 0.2, 10], [(from + to) / 2, 8.5 + n * 0.35, 7.6], [to, 7.9, 5.6], [to, 6.8, UNO.z + 2.45]]), color);
    })
  );
  add(wire([[-3.6, 7, -3], [-4.4, 8.9, -2.2], [-2.6, 9.7, -2.2], [-1.4, 8.6, -2.8]]), "#e23a3a");
  add(wire([[-3.3, 7.1, -2.7], [-3.9, 8.5, -1.7], [-2.2, 9.2, -1.8], [-1, 8.6, -2.8]]), "#20222b");

  return merge(parts);
};

const makeMetals = () => {
  const parts = [];
  const add = (...args) => parts.push(part(...args));
  // USB port, capacitors, the clock and the legs of the chip on the Uno.
  add(box(1.7, 1.1, 1.25, 0.08), SILVER, [-3.05, UNO.y + 0.64, UNO.z + 1.2]);
  add(box(0.05, 0.75, 0.9, 0.02), "#4a4e5a", [-3.91, UNO.y + 0.64, UNO.z + 1.2]);
  [-1.5, -0.8].forEach((x) => add(rod(0.31, 0.6), SILVER, [x, UNO.y + 0.4, UNO.z + 1.7]));
  add(box(1, 0.35, 0.42, 0.18), SILVER, [-1.35, UNO.y + 0.3, UNO.z + 0.15]);
  [0.72, 1.58].forEach((z) => add(box(3.4, 0.2, 0.08, 0.02), SILVER, [1.1, UNO.y + 0.22, UNO.z + z]));
  // Motor cans, axles and the ball at the front.
  [1, -1].forEach((side) => {
    add(rod(1.0, 1.6), SILVER, [side * 4.35, WHEEL_RADIUS, 0.4], [Math.PI / 2, 0, 0]);
    add(rod(0.27, 3), "#f7d774", [side * 5.8, WHEEL_RADIUS, AXLE_Z], [0, 0, Math.PI / 2]);
    [-2.7, 2.7].forEach((x) => add(rod(0.16, 0.1), SILVER, [x * side, PLATE_Y + 0.06, side * 0.9]));
  });
  add(new THREE.SphereGeometry(1.15, 28, 20), SILVER, [0, 1.17, 6.6]);
  // Brass posts.
  [[1.2, 5.7], [-1.2, 5.7], [1.2, 7.5], [-1.2, 7.5]].forEach(([x, z]) => add(rod(0.2, 1.3, 6), "#e0a83c", [x, 3.75, z]));
  [[3, 0.5], [-3, 0.5], [3, 4.6], [-3, 4.6]].forEach(([x, z]) => add(rod(0.2, 1, 6), "#e0a83c", [x, 5.15, z]));
  [[1.9, -3], [-1.9, -3], [1.9, -6.8], [-1.9, -6.8]].forEach(([x, z]) => add(rod(0.2, 0.7, 6), "#e0a83c", [x, 7.55, z]));
  [[1.9, -3], [-1.9, -3], [1.9, -6.8], [-1.9, -6.8]].forEach(([x, z]) => add(rod(0.22, 0.12), SILVER, [x, 8.08, z]));
  return merge(parts);
};

// One wheel, lying on its side: the axle is the x axis.
const makeWheel = () => {
  const tire = [];
  const profile = [[2.35, -1.25], [3, -1.25], [3.18, -1.05], [3.18, 1.05], [3, 1.25], [2.35, 1.25], [2.35, -1.25]];
  tire.push(part(new THREE.LatheGeometry(profile.map(([x, y]) => new THREE.Vector2(x, y)), 48), "#23252f", [0, 0, 0], [0, 0, Math.PI / 2]));
  const blocks = 26;
  for (let i = 0; i < blocks; i += 1) {
    [0.62, -0.62].forEach((x, row) => {
      const angle = ((i + row / 2) / blocks) * Math.PI * 2;
      const block = part(box(1.05, 0.22, 0.5, 0.05), "#2c2f3b", [x, 3.2, 0], [0, 0, 0]);
      block.rotateX(angle);
      tire.push(block);
    });
  }
  const hub = [];
  hub.push(part(new THREE.TorusGeometry(2.2, 0.24, 10, 40), YELLOW, [1.05, 0, 0], [0, Math.PI / 2, 0]));
  hub.push(part(new THREE.TorusGeometry(2.2, 0.24, 10, 40), YELLOW, [-1.05, 0, 0], [0, Math.PI / 2, 0]));
  hub.push(part(rod(0.62, 2.3), YELLOW, [0, 0, 0], [0, 0, Math.PI / 2]));
  for (let i = 0; i < 6; i += 1) {
    const spoke = part(box(1.7, 1.9, 0.38, 0.08), YELLOW, [0, 1.35, 0]);
    spoke.rotateX((i / 6) * Math.PI * 2);
    hub.push(spoke);
  }
  return { tire: merge(tire), hub: merge(hub) };
};

// The print on a circuit board: copper lines, pads and white text.
const makePrint = (width, height, draw) => {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  draw(canvas.getContext("2d"));
  const texture = new THREE.CanvasTexture(canvas);
  texture.encoding = THREE.sRGBEncoding;
  texture.anisotropy = 4;
  return texture;
};

const makeUnoPrint = () =>
  makePrint(690, 540, (ink) => {
    ink.fillStyle = "#0a4da6";
    ink.fillRect(0, 0, 690, 540);
    ink.strokeStyle = "#1c67c9";
    ink.lineWidth = 5;
    for (let i = 0; i < 26; i += 1) {
      const x = 150 + ((i * 97) % 520);
      const y = 70 + ((i * 53) % 400);
      const run = 40 + ((i * 31) % 70);
      ink.beginPath();
      ink.moveTo(x, y);
      ink.lineTo(x + run, y);
      ink.lineTo(x + run + 26, y + (i % 2 ? 26 : -26));
      ink.lineTo(x + run + 26, y + (i % 2 ? 80 : -80));
      ink.stroke();
    }
    ink.fillStyle = "#e6c067";
    for (let i = 0; i < 30; i += 1) {
      ink.beginPath();
      ink.arc(160 + ((i * 71) % 500), 60 + ((i * 113) % 420), 5, 0, 7);
      ink.fill();
    }
    ink.fillStyle = "#ffffff";
    ink.font = "800 76px Poppins, sans-serif";
    ink.fillText("UNO", 420, 215);
    ink.font = "600 24px Poppins, sans-serif";
    ink.fillText("DIGITAL (PWM~)", 330, 78);
    ink.fillText("POWER", 260, 478);
    ink.fillText("ANALOG IN", 490, 478);
    ink.strokeStyle = "#ffffff";
    ink.lineWidth = 3;
    ink.strokeRect(228, 12, 440, 34);
    ink.strokeRect(236, 494, 432, 34);
  });

const LED_COLORS = { on: "#58ff7a", off: "#0b2f17" };

const Glow = ({ color, size, ...props }) => {
  const texture = useMemo(
    () =>
      makePrint(64, 64, (ink) => {
        const light = ink.createRadialGradient(32, 32, 0, 32, 32, 32);
        light.addColorStop(0, "rgba(255,255,255,1)");
        light.addColorStop(0.25, "rgba(255,255,255,0.45)");
        light.addColorStop(1, "rgba(255,255,255,0)");
        ink.fillStyle = light;
        ink.fillRect(0, 0, 64, 64);
      }),
    []
  );
  return (
    <sprite scale={size} {...props}>
      <spriteMaterial map={texture} color={color} transparent depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
    </sprite>
  );
};

// `ref` gives `wheels` (left and right, turn them around x) and `showSensors([left, middle, right])`.
// As on the real boards, one light is the power, and the other goes dark above the black line.
const RobotModel = forwardRef((props, ref) => {
  const left = useRef(null);
  const right = useRef(null);
  const leds = useRef([]);

  const { plate, edges, plastics, metals, wheel, unoPrint } = useMemo(() => {
    const clear = makePlate();
    return {
      plate: clear,
      edges: new THREE.EdgesGeometry(clear, 40),
      plastics: makePlastics(),
      metals: makeMetals(),
      wheel: makeWheel(),
      unoPrint: makeUnoPrint(),
    };
  }, []);

  useImperativeHandle(ref, () => ({
    wheels: [left.current, right.current],
    showSensors: (seen) =>
      leds.current.forEach((led, i) => {
        led.children[0].material.color.set(seen[i] ? LED_COLORS.off : LED_COLORS.on);
        led.children[1].visible = !seen[i];
      }),
  }));

  return (
    <group {...props}>
      <mesh geometry={plastics} castShadow receiveShadow>
        <meshStandardMaterial vertexColors roughness={0.42} metalness={0.02} />
      </mesh>
      <mesh geometry={metals} castShadow receiveShadow>
        <meshStandardMaterial vertexColors roughness={0.24} metalness={0.95} />
      </mesh>
      <mesh position={[0, UNO.y + 0.1, UNO.z]} rotation={[-Math.PI / 2, 0, Math.PI]} receiveShadow>
        <planeGeometry args={[6.86, 5.36]} />
        <meshStandardMaterial map={unoPrint} roughness={0.45} />
      </mesh>

      {[left, right].map((node, i) => (
        <group key={i} ref={node} position={[i ? -WHEEL_X : WHEEL_X, WHEEL_RADIUS, AXLE_Z]}>
          <mesh geometry={wheel.tire} castShadow receiveShadow>
            <meshStandardMaterial vertexColors roughness={0.72} />
          </mesh>
          <mesh geometry={wheel.hub} castShadow receiveShadow>
            <meshStandardMaterial vertexColors roughness={0.38} />
          </mesh>
        </group>
      ))}

      <mesh geometry={plate} renderOrder={2}>
        <meshPhysicalMaterial color="#cfe6ff" transparent opacity={0.22} roughness={0.04} clearcoat={1} depthWrite={false} side={THREE.DoubleSide} />
      </mesh>
      <lineSegments geometry={edges} renderOrder={3}>
        <lineBasicMaterial color="#c9ecff" transparent opacity={0.55} />
      </lineSegments>

      {SENSOR_X.map((x, i) => (
        <React.Fragment key={x}>
          <mesh position={[x + 0.42, 4.5, 10.62]}>
            <sphereGeometry args={[0.15, 12, 10]} />
            <meshBasicMaterial color={LED_COLORS.on} toneMapped={false} />
          </mesh>
          <group
            ref={(node) => {
              leds.current[i] = node;
            }}
            position={[x - 0.35, 4.4, 10.66]}
          >
            <mesh>
              <sphereGeometry args={[0.17, 12, 10]} />
              <meshBasicMaterial color={LED_COLORS.on} toneMapped={false} />
            </mesh>
            <Glow color={LED_COLORS.on} size={2.3} position={[0, 0, 0.3]} />
          </group>
        </React.Fragment>
      ))}
      {/* Power lights on the driver and the Uno. */}
      <Glow color="#ff3b30" size={2.4} position={[-0.2, 8.4, -3.5]} />
      <Glow color="#ff5a36" size={1.7} position={[-0.4, UNO.y + 0.5, UNO.z - 0.9]} />
    </group>
  );
});

RobotModel.displayName = "RobotModel";

export default RobotModel;
