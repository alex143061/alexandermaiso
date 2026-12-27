import React, { useRef, useState } from "react";

import { createFollower, distanceToLine, driveFollower } from "../../utils/lineFollower";
import { INK, Stage, clamp, ease, placeOf, smooth, useStage } from "./Stage";

const PALE = "#fde3f0";
const LIGHT = "#fac3dd";
const MIDDLE = "#e0559b";
const DEEP = "#b52a72";

const TILE = 92;
const SPEED = 168;
// The robot is drawn small and shown 1.3 times as big. These are its real sizes on the floor.
const SIZE = 1.3;
const REACH = 46 * SIZE;
const SENSORS = 13 * SIZE;
const LAY = 0.9; // seconds to put a new line on the floor

// Three lines to start with. Each one is a place for every angle, from -1 to 1.
const SHAPES = [
  (a) => [Math.sin(a), Math.sin(2 * a)],
  (a) => [Math.cos(a) * (0.84 + 0.16 * Math.cos(5 * a)), Math.sin(a) * (0.84 + 0.16 * Math.cos(5 * a))],
  (a) => [Math.cos(a) - 0.1 * Math.cos(2 * a), Math.sin(a) * (0.84 - 0.24 * Math.cos(2 * a)) + 0.12 * Math.sin(3 * a)],
];

const makeLine = (shape, width) => {
  const across = Math.min(width / 2 - 72, 400);
  return Array.from({ length: 241 }, (_, i) => {
    const [x, y] = SHAPES[shape]((i / 240) * Math.PI * 2);
    return { x: x * across, y: 276 + y * 126 };
  });
};

// Takes the shaking of a hand out of a drawn line.
const calm = (points, rounds = 3) => {
  let line = points;
  for (let round = 0; round < rounds; round += 1) {
    line = line.map((point, i) => {
      if (!i || i === line.length - 1) return point;
      return { x: (line[i - 1].x + point.x * 2 + line[i + 1].x) / 4, y: (line[i - 1].y + point.y * 2 + line[i + 1].y) / 4 };
    });
  }
  return line;
};

const pathOf = (points) => (points.length ? `M${points.map(({ x, y }) => `${x.toFixed(1)} ${y.toFixed(1)}`).join("L")}` : "");
const lengthOf = (points) => points.slice(1).reduce((sum, { x, y }, i) => sum + Math.hypot(x - points[i].x, y - points[i].y), 0);

const startOn = (line) =>
  createFollower({
    x: line[0].x,
    y: line[0].y,
    heading: Math.atan2(line[Math.min(6, line.length - 1)].y - line[0].y, line[Math.min(6, line.length - 1)].x - line[0].x),
    reach: REACH,
    gap: SENSORS,
    track: 46 * SIZE,
  });

// The robot from above. It drives to the right.
const Robot = ({ parts }) => (
  <g strokeLinejoin="round">
    <path d="M-34 -30H26L50 -20V20L26 30H-34Z" fill={INK} opacity="0.25" transform="translate(5 8)" />
    {[-1, 1].map((side, i) => (
      <g key={side} transform={`translate(0 ${side * 31})`}>
        <rect x="-19" y="-8" width="38" height="16" rx="5" fill={INK} />
        <path ref={(node) => { parts.treads[i] = node; }} d="M-15 0H15" stroke={LIGHT} strokeWidth="12" strokeDasharray="3 6" />
      </g>
    ))}
    <path d="M-34 -24H22L40 -15V15L22 24H-34Q-38 24 -38 20V-20Q-38 -24 -34 -24Z" fill="#ffffff" stroke={INK} strokeWidth="4" />
    <rect x="-32" y="-16" width="24" height="32" rx="3" fill={DEEP} stroke={INK} strokeWidth="3" />
    <path d="M-27 -10H-13M-27 -4H-13M-27 2H-13M-27 8H-13" stroke={INK} strokeWidth="3" />
    <rect x="-3" y="-17" width="28" height="30" rx="3" fill="#2f6fe4" stroke={INK} strokeWidth="3" />
    <rect x="4" y="-9" width="13" height="5" fill={INK} />
    <circle cx="19" cy="7" r="2.5" fill="#ffffff" />
    <path d="M-8 -8C-6 -14 -6 -12 -3 -10M-8 0H-3M-8 7C-6 12 -5 10 -3 8" stroke="#fbbf24" strokeWidth="2.5" fill="none" />
    <path d="M25 -10L41 -13M25 0H41M25 7L41 13" stroke="#fb923c" strokeWidth="3" />
    <rect x="39" y="-20" width="14" height="40" rx="4" fill={INK} />
    {[-13, 0, 13].map((y, i) => (
      <g key={y}>
        <circle ref={(node) => { parts.glow[i] = node; }} cx="46" cy={y} r="11" fill="#ffffff" opacity="0" />
        <circle ref={(node) => { parts.eyes[i] = node; }} cx="46" cy={y} r="4.5" />
      </g>
    ))}
  </g>
);

const RobotScene = ({ playing, action }) => {
  const parts = useRef({ treads: [], glow: [], eyes: [], lamps: [], motors: [] }).current;
  const [drawing, setDrawing] = useState(false);
  const now = useRef({ shape: 0, line: null, own: false, laid: 9, trail: [], roll: 0, lift: 0, hand: null, stroke: null, old: "" }).current;

  const lay = (line, own) => {
    Object.assign(now, { old: pathOf(now.line), line, own, laid: 0, trail: [], length: lengthOf(line) });
    now.robot = startOn(line);
  };

  const step = (dt) => {
    now.laid += dt;
    now.lift = smooth(now.lift, 0, 9, dt);
    if (now.hand || now.laid < LAY) return;
    const { robot, line } = now;
    driveFollower(robot, (x, y) => distanceToLine(x, y, line), SPEED, dt);
    now.roll += ((robot.left + robot.right) / 2) * dt;
    // At the end of an open line it turns around by itself. If it never finds the line again,
    // it is put back at the start.
    const outside = Math.abs(robot.x) > stage.width / 2 + 50 || robot.y < -50 || robot.y > 550;
    if (robot.searching > 9 || outside) {
      now.robot = startOn(line);
      now.lift = 1;
      now.trail = [];
    }
    const nose = { x: robot.x + Math.cos(robot.heading) * REACH * 0.4, y: robot.y + Math.sin(robot.heading) * REACH * 0.4 };
    const last = now.trail[now.trail.length - 1];
    if (!last || Math.hypot(last.x - nose.x, last.y - nose.y) > 5) now.trail.push(nose);
    if (now.trail.length > 70) now.trail.shift();
  };

  const draw = () => {
    const { robot, line, laid, stroke, hand } = now;
    const fresh = ease(clamp(laid / LAY));
    const total = now.length ?? lengthOf(line);
    parts.line.setAttribute("d", pathOf(line));
    parts.line.setAttribute("stroke-dasharray", fresh < 1 ? `${total * fresh} ${total + 60}` : "none");
    parts.shine.setAttribute("d", fresh < 1 ? "" : pathOf(line));
    parts.old.setAttribute("d", fresh < 1 ? now.old : "");
    parts.old.setAttribute("opacity", ((1 - fresh) * 0.6).toFixed(2));
    parts.stroke.setAttribute("d", hand ? pathOf(stroke) : "");
    parts.tape.setAttribute("opacity", hand && stroke.length > 1 ? 1 : 0);
    if (hand) parts.tape.setAttribute("transform", `translate(${hand.x} ${hand.y}) rotate(${stroke.length * 24})`);

    now.trail.slice(1).forEach(({ x, y }, i) => {
      const node = parts.trail.children[i];
      node?.setAttribute("d", `M${now.trail[i].x.toFixed(1)} ${now.trail[i].y.toFixed(1)}L${x.toFixed(1)} ${y.toFixed(1)}`);
      node?.setAttribute("opacity", ((i + 1) / now.trail.length).toFixed(2));
    });
    for (let i = Math.max(0, now.trail.length - 1); i < parts.trail.children.length; i += 1) parts.trail.children[i].setAttribute("opacity", 0);

    const waiting = Boolean(hand);
    const size = SIZE + now.lift * 0.5;
    parts.robot.setAttribute("transform", `translate(${robot.x.toFixed(2)} ${robot.y.toFixed(2)}) rotate(${((robot.heading * 180) / Math.PI).toFixed(2)}) scale(${size.toFixed(3)})`);
    parts.robot.setAttribute("opacity", waiting ? 0.45 : 1);
    parts.treads.forEach((node) => node.setAttribute("stroke-dashoffset", now.roll.toFixed(1)));
    robot.seen.forEach((amount, i) => {
      const on = amount > 0.4;
      parts.eyes[i].setAttribute("fill", on ? "#ffffff" : DEEP);
      parts.glow[i].setAttribute("opacity", on ? 0.4 : 0);
      parts.lamps[i].setAttribute("fill", on ? INK : "#ffffff");
    });
    [robot.left, robot.right].forEach((speed, i) => {
      const height = clamp(speed / (SPEED * 1.8), 0.04, 1) * 44;
      parts.motors[i].setAttribute("height", height.toFixed(1));
      parts.motors[i].setAttribute("y", (62 - height).toFixed(1));
    });
  };

  const stage = useStage({ playing, step, draw, warmUp: 2.4 });
  const { width } = stage;

  // The first lines fit the space. A line that somebody drew stays as it is.
  if (now.width !== width) {
    now.width = width;
    if (!now.own) {
      now.line = makeLine(now.shape, width);
      now.length = lengthOf(now.line);
      now.robot = startOn(now.line);
      now.trail = [];
    }
  }

  const next = () => {
    now.shape = (now.shape + 1) % SHAPES.length;
    lay(makeLine(now.shape, width), false);
    stage.answer(LAY + 2.2);
  };

  // Drawing with the mouse or a finger. A finger that starts up or down scrolls the page: the
  // browser takes it over then, and tells us with "pointercancel".
  const down = (event) => {
    if (event.button) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    now.stroke = [placeOf(event, width)];
  };
  const move = (event) => {
    if (!now.stroke) return;
    const place = placeOf(event, width);
    place.x = clamp(place.x, -width / 2 + 14, width / 2 - 14);
    place.y = clamp(place.y, 14, 486);
    const last = now.stroke[now.stroke.length - 1];
    const moved = Math.hypot(place.x - last.x, place.y - last.y) > 7;
    if (moved) now.stroke.push(place);
    if (moved || now.hand) now.hand = place;
    if (moved && !drawing) setDrawing(true);
    if (!stage.live) draw();
  };
  const up = (event) => {
    const { stroke } = now;
    Object.assign(now, { hand: null, stroke: null });
    setDrawing(false);
    if (!stroke) return;
    if (event.type === "pointercancel") {
      if (!stage.live) draw();
    } else if (lengthOf(stroke) > 130) {
      const [first, last] = [stroke[0], stroke[stroke.length - 1]];
      const closed = Math.hypot(first.x - last.x, first.y - last.y) < 70 && lengthOf(stroke) > 420;
      lay(calm(closed ? [...stroke, first] : stroke), true);
      now.laid = LAY;
      now.lift = 0.6;
      stage.answer(2);
    } else {
      // A short click puts the robot down in that place. It looks for the line by itself.
      now.robot = { ...now.robot, ...stroke[stroke.length - 1], searching: 0 };
      Object.assign(now, { lift: 1, trail: [] });
      stage.answer(1.6);
    }
  };

  const tiles = Math.ceil(width / TILE / 2) + 1;
  const panel = width / 2 - (width > 640 ? 26 : 16) - 176;

  return (
    <Stage
      stage={stage}
      action={action}
      onAction={next}
      label="A line follower robot from above. Its three sensors look for the black line and its two motors steer. Drag to draw a new line for it."
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={up}
      style={{ touchAction: "pan-y", cursor: drawing ? "grabbing" : "crosshair" }}
    >
      {/* White tiles in pink light, like the floor the real robot drives on. */}
      <path
        d={Array.from({ length: tiles * 2 + 1 }, (_, i) => `M${(i - tiles) * TILE} 0V500`).join("") + [1, 2, 3, 4, 5].map((i) => `M${-width} ${i * TILE - 16}H${width}`).join("")}
        stroke={LIGHT}
        strokeOpacity="0.55"
        strokeWidth="4"
      />
      {Array.from({ length: 9 }, (_, i) => (
        <rect key={i} x={(((i * 5) % (tiles * 2)) - tiles) * TILE + 2} y={((i * 3) % 5) * TILE - 14} width={TILE - 4} height={TILE - 4} fill={LIGHT} opacity="0.3" />
      ))}

      <path ref={(node) => { parts.old = node; }} fill="none" stroke={MIDDLE} strokeWidth="22" strokeLinejoin="round" strokeLinecap="round" />
      <path ref={(node) => { parts.line = node; }} fill="none" stroke={INK} strokeWidth="22" strokeLinejoin="round" strokeLinecap="round" />
      <path ref={(node) => { parts.shine = node; }} fill="none" stroke="#ffffff" strokeOpacity="0.14" strokeWidth="6" strokeLinejoin="round" />
      <path ref={(node) => { parts.stroke = node; }} fill="none" stroke={INK} strokeWidth="22" strokeLinejoin="round" strokeLinecap="round" />
      <g ref={(node) => { parts.trail = node; }} stroke="#ffffff" strokeWidth="6" strokeLinecap="round">
        {Array.from({ length: 70 }, (_, i) => <path key={i} opacity="0" />)}
      </g>
      <g ref={(node) => { parts.robot = node; }}><Robot parts={parts} /></g>
      <g ref={(node) => { parts.tape = node; }} opacity="0">
        <circle r="25" fill={INK} stroke="#ffffff" strokeWidth="3" />
        <circle r="13" fill={PALE} stroke={INK} strokeWidth="3" />
        <path d="M0 -20V-16M0 20V16M-20 0H-16M20 0H16" stroke="#ffffff" strokeWidth="3" />
      </g>

      {/* What the robot sees, and what it does about it. */}
      <g transform={`translate(${panel} ${width > 640 ? 24 : 14})`} pointerEvents="none">
        <rect width="176" height="104" rx="8" fill="#ffffff" stroke={INK} strokeWidth="5" />
        <path d="M88 4V100" stroke={INK} strokeOpacity="0.15" strokeWidth="2" />
        {[0, 1, 2].map((i) => <circle key={i} ref={(node) => { parts.lamps[i] = node; }} cx={20 + i * 24} cy="40" r="9" stroke={INK} strokeWidth="4" />)}
        {[0, 1].map((i) => (
          <g key={i}>
            <rect x={106 + i * 30} y="16" width="18" height="48" rx="3" fill={PALE} />
            <rect ref={(node) => { parts.motors[i] = node; }} x={106 + i * 30} width="18" rx="3" fill={MIDDLE} />
          </g>
        ))}
        <g fontSize="18" fontWeight="600" textAnchor="middle" fill={INK}>
          <text x="45" y="88">Sensors</text>
          <text x="130" y="88">Motors</text>
        </g>
      </g>
    </Stage>
  );
};

export default RobotScene;
