import React, { useEffect, useRef } from "react";
import { motion, useAnimationFrame, useMotionValue, useReducedMotion, useSpring } from "framer-motion";

// Size of one layer, and the space between layers, in pixels before scaling.
const WIDTH = 480;
const HEIGHT = 320;
const GAP = 80;
const LIFT = 84;

// The drive: where each photo is taken on the map.
const ROUTE = [
  { x: 65, y: 214 },
  { x: 110, y: 156 },
  { x: 180, y: 104 },
  { x: 250, y: 140 },
  { x: 250, y: 200 },
  { x: 320, y: 214 },
  { x: 390, y: 160 },
  { x: 440, y: 104 },
];

// Holes made by the visitor replace the planned photo with the same number.
export const shotAt = (n, dug) => {
  const point = { ...ROUTE[n % ROUTE.length], ...dug.find((hole) => hole.n === n) };
  return {
    ...point,
    id: 140 + n,
    lat: (7.07 - point.y / 10000).toFixed(4),
    lng: (125.6 + point.x / 10000).toFixed(4),
    satellites: 7 + ((n * 3) % 5),
  };
};

// The numbers of the photos to show on the map, up to photo n:
// every hole made by the visitor, and the last lap of planned photos.
const pinsUntil = (n, dug) => {
  const made = dug.map((hole) => hole.n).filter((i) => i <= n);
  const planned = Array.from({ length: n + 1 }, (_, i) => i).filter((i) => !made.includes(i));
  return [...made, ...planned.slice(-ROUTE.length)].sort((a, b) => a - b);
};

// The road, cut into strips that can be clicked.
const STRIP = 40;
const ROAD_STRIPS = Array.from({ length: WIDTH / STRIP }, (_, i) => i * STRIP);

// A pothole rolls to the camera, stops for its photo, and rolls on. In seconds.
const CAMERA_X = 243;
const ROLL = 3.4;
const PHOTO_AT = 1.5;

// The map, cut into cells. A click lands on the street nearest to its cell.
const nearest = (value, streets) =>
  streets.reduce((best, street) => (Math.abs(street - value) < Math.abs(best - value) ? street : best));
const MAP_CELLS = [];
for (let top = 50; top < HEIGHT; top += 45) {
  for (let left = 0; left < WIDTH; left += STRIP) {
    const x = left + STRIP / 2;
    const y = top + 22;
    const streetX = nearest(x, [110, 250, 390]);
    const streetY = nearest(y, [104, 214]);
    MAP_CELLS.push({
      left,
      top,
      ...(Math.abs(streetX - x) < Math.abs(streetY - y) ? { x: streetX, y } : { x, y: streetY }),
    });
  }
}

// Clicks on the road or map must not also count as a click on the layer.
const only = (action) => (e) => {
  e.stopPropagation();
  action();
};

const HardwareFace = ({ n, dug, onRoad }) => {
  const shot = shotAt(n, dug);
  const from = shot.from ?? WIDTH + 50;
  return (
    <svg viewBox="0 0 480 320" className="w-full h-full">
      <g fill="none" stroke="#f472b6" strokeWidth="2.5" opacity="0.75">
        <path d="M150 62H180M150 82H180M150 102H180M150 122H180M306 62H336M306 82H336M306 102H336" />
        <path d="M210 38V22H60M234 38V14H420M88 146V166H30M395 122V166H450" />
      </g>
      <g fill="#12060d" stroke="#f472b6" strokeWidth="2.5">
        <rect x="26" y="38" width="124" height="108" rx="10" />
        <rect x="180" y="38" width="126" height="108" rx="8" />
        <rect x="336" y="46" width="118" height="76" rx="8" />
      </g>
      <circle cx="88" cy="110" r="29" fill="#2a0b1c" stroke="#f472b6" strokeWidth="2.5" />
      <motion.circle
        key={`button-${shot.id}`}
        cx="88"
        cy="110"
        fill="#fbbf24"
        initial={{ r: 23 }}
        animate={{ r: [23, 16, 23] }}
        transition={{ delay: PHOTO_AT - 0.2, duration: 0.35 }}
      />
      <circle cx="243" cy="112" r="20" fill="#2a0b1c" stroke="#ffd3e8" strokeWidth="3" />
      <circle cx="243" cy="112" r="8" fill="#f472b6" className="signal-led" />
      <g fill="#ffd3e8" textAnchor="middle" className="model-code">
        <text x="243" y="74" fontSize="18">ESP32-CAM</text>
        <text x="395" y="78" fontSize="24">GPS</text>
        <text x="395" y="106" fontSize="18" fill="#ffffff">{shot.satellites} sats</text>
        <text x="88" y="66" fontSize="18">BUTTON</text>
      </g>
      <circle cx="436" cy="64" r="6" fill="#f472b6" className="signal-led" />
      <path d="M243 146L183 246H303Z" fill="#f472b6" className="camera-view" />
      <g className="road-scroll">
        <path
          d="M0 246H70q8 0 14 14t22 0 14-14H250q8 0 12 24t26 0 12-24H380q6 0 10 10t16 0 10-10H480H550q8 0 14 14t22 0 14-14H730q8 0 12 24t26 0 12-24H860q6 0 10 10t16 0 10-10H960V320H0Z"
          fill="#12060d"
          stroke="#ffd3e8"
          strokeWidth="3"
        />
      </g>
      <motion.g
        key={shot.id}
        initial={{ x: from }}
        animate={{ x: [from, from, CAMERA_X, CAMERA_X, -90] }}
        transition={{ duration: ROLL, times: [0, 0.1, 0.38, 0.6, 1], ease: "easeInOut" }}
      >
        <motion.g
          initial={{ scaleY: 0 }}
          animate={{ scaleY: 1 }}
          transition={{ type: "spring", stiffness: 320, damping: 12 }}
          style={{ originX: "50%", originY: "0%" }}
        >
          <path d="M-42 242L-30 264L-14 278L6 270L20 276L42 242Z" fill="#2a0b1c" />
          <path d="M-42 246L-30 264L-14 278L6 270L20 276L42 246" fill="none" stroke="#fbbf24" strokeWidth="5" strokeLinejoin="round" />
        </motion.g>
      </motion.g>
      {/* The flash, at the moment the button is pressed. */}
      <motion.path
        key={`flash-${shot.id}`}
        d="M243 146L183 246H303Z"
        fill="#ffffff"
        initial={{ opacity: 0 }}
        animate={{ opacity: [0, 0.95, 0] }}
        transition={{ delay: PHOTO_AT, duration: 0.5, times: [0, 0.15, 1] }}
      />
      {ROAD_STRIPS.map((x) => (
        <rect
          key={x}
          data-road={x}
          x={x}
          y="222"
          width={STRIP}
          height="98"
          className="road-strip"
          onClick={only(() => onRoad(x + STRIP / 2))}
        />
      ))}
    </svg>
  );
};

const NetworkFace = ({ n, dug }) => {
  const shot = shotAt(n, dug);
  return (
    <svg viewBox="0 0 480 320" className="w-full h-full">
      <g fill="none" stroke="#38bdf8" strokeWidth="2.5">
        {[0, 1, 2].map((i) => (
          <circle key={i} cx="96" cy="104" r="84" className="radio-wave" style={{ animationDelay: `${i * -0.8}s` }} />
        ))}
        <path d="M130 104H214M286 104H352" strokeDasharray="8 8" className="signal-flow" />
        <rect x="214" y="70" width="72" height="68" rx="10" fill="#06151f" />
        <path d="M362 130a24 24 0 0 1 4-47 34 34 0 0 1 64 8 21 21 0 0 1-2 39z" fill="#06151f" />
        <path d="M232 92H268M232 104H268M232 116H254" />
      </g>
      <circle cx="96" cy="104" r="13" fill="#38bdf8" />
      <rect x="28" y="198" width="424" height="104" rx="10" fill="#06151f" stroke="#38bdf8" strokeOpacity="0.5" strokeWidth="2" />
      <g fill="#d8f1ff" fontSize="20" className="model-code">
        <text x="48" y="231">{`{ "latitude": ${shot.lat},`}</text>
        <text x="48" y="258">{`  "longitude": ${shot.lng},`}</text>
        <text x="48" y="285">{'  "image": "/9j/4AAQSkZJ…" }'}</text>
      </g>
    </svg>
  );
};

const COLUMNS = "grid grid-cols-[1fr_1.5fr_1.8fr_0.9fr_1fr] items-center px-3";

const DataFace = ({ n, dug }) => (
  <div className="model-code p-5 h-full grid text-[20px]" style={{ gridTemplateRows: "repeat(6, 1fr)" }}>
    <div className={`${COLUMNS} text-[#fb923c] border-b-2 border-[#fb923c]/60`}>
      <span>id</span>
      <span>lat</span>
      <span>lng</span>
      <span>sats</span>
      <span className="text-right">map</span>
    </div>
    {[0, 1, 2, 3, 4]
      .filter((back) => n - back >= 0)
      .map((back) => {
        const shot = shotAt(n - back, dug);
        return (
          <motion.div
            key={shot.id}
            layout="position"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className={`${COLUMNS} border-b border-[#fb923c]/20 ${
              back === 0 ? "text-white bg-[#fb923c]/30" : "text-[#ffe7d1]"
            }`}
          >
            <span>{shot.id}</span>
            <span>{shot.lat}</span>
            <span>{shot.lng}</span>
            <span>{shot.satellites}</span>
            <span className="text-right underline underline-offset-4">View</span>
          </motion.div>
        );
      })}
  </div>
);

const LogicFace = ({ n, dug }) => {
  const { id, lat, lng } = shotAt(n, dug);
  const steps = ["  drive.save(photo.image);", "  sheet.addRow(lat, lng);", "  map.dropPin(lat, lng);"];
  return (
    <pre className="model-code p-6 text-[20px] leading-[34px] text-left text-[#cfc6f7]">
      <span className="block px-3">{"function doPost(photo) {"}</span>
      <span className="block px-3">{`  const lat = ${lat};`}</span>
      <span className="block px-3">{`  const lng = ${lng};`}</span>
      <span className="block px-3"> </span>
      {steps.map((step, i) => (
        // The three steps light up one after another.
        <motion.span
          key={`${id}-${step}`}
          className="block px-3 rounded"
          initial={{ backgroundColor: "rgba(167,139,250,0)", color: "#cfc6f7" }}
          animate={{ backgroundColor: "rgba(167,139,250,0.4)", color: "#ffffff" }}
          transition={{ delay: 0.15 + i * 0.25, duration: 0.2 }}
        >
          {step}
        </motion.span>
      ))}
      <span className="block px-3">{"}"}</span>
    </pre>
  );
};

const InterfaceFace = ({ n, dug, onMap }) => {
  const here = shotAt(n, dug);
  const found = n + 1;
  return (
    <svg viewBox="0 0 480 320" className="w-full h-full">
      <g stroke="#1d474a" strokeWidth="16" fill="none">
        <path d="M0 104H480M0 214H480M110 64V320M250 64V320M390 64V320" />
        <path d="M0 290L200 64" strokeWidth="9" />
      </g>
      <path
        d="M0 214H110V104H250V214H390V104H480"
        fill="none"
        stroke="#2dd4bf"
        strokeWidth="5"
        strokeLinejoin="round"
        strokeDasharray="10 9"
        className="signal-flow"
      />
      {MAP_CELLS.map((cell) => (
        <g key={`${cell.left}-${cell.top}`} className="map-cell" onClick={only(() => onMap(cell.x, cell.y))}>
          <rect data-map={`${cell.left}-${cell.top}`} x={cell.left} y={cell.top} width={STRIP} height="45" fill="transparent" />
          <circle cx={cell.x} cy={cell.y} r="14" />
        </g>
      ))}
      <g className="pointer-events-none">
        {pinsUntil(n, dug).map((i) => {
          const { x, y } = shotAt(i, dug);
          return (
            <motion.g
              key={i}
              initial={{ opacity: 0, y: -46 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ type: "spring", stiffness: 260, damping: 14 }}
            >
              <path
                d={`M${x} ${y}c-20-24-25-32-25-43a25 25 0 0 1 50 0c0 11-5 19-25 43z`}
                fill="#fbbf24"
                stroke="#07131a"
                strokeWidth="3"
              />
              <text x={x} y={y - 36} textAnchor="middle" fontSize="20" fontWeight="800" fill="#07131a">
                {i + 1}
              </text>
            </motion.g>
          );
        })}
        <motion.circle
          r="11"
          fill="#ffffff"
          stroke="#2dd4bf"
          strokeWidth="5"
          initial={false}
          animate={{ cx: here.x, cy: here.y }}
          transition={{ duration: 0.8, ease: "easeInOut" }}
        />
      </g>
      <rect width="480" height="50" fill="#07171a" />
      <text x="22" y="34" fontSize="22" fontWeight="800" fill="#ffffff">ROADWATCH</text>
      <text x="458" y="34" fontSize="20" fontWeight="600" textAnchor="end" fill="#fbbf24">
        {found} {found === 1 ? "pothole" : "potholes"} found
      </text>
    </svg>
  );
};

// Bottom to top, the way a photo travels. The ids match the layers in About.jsx.
const FACES = [
  { id: "hardware", color: "#f472b6", background: "#2a0b1c", Face: HardwareFace },
  { id: "network", color: "#38bdf8", background: "#0a2030", Face: NetworkFace },
  { id: "data", color: "#fb923c", background: "#24130a", Face: DataFace },
  { id: "logic", color: "#a78bfa", background: "#170f33", Face: LogicFace },
  { id: "interface", color: "#2dd4bf", background: "#0a2326", Face: InterfaceFace },
];

export const LAYER_IDS = FACES.map((face) => face.id);

// Lines that carry the signal up through every layer: corner position and timing.
const WIRES = [
  { x: 14, y: HEIGHT - 14, color: "#2dd4bf", delay: "0s" },
  { x: WIDTH - 14, y: HEIGHT - 14, color: "#fb923c", delay: "-1.1s" },
  { x: 14, y: 14, color: "#a78bfa", delay: "-2s" },
];

const spring = { type: "spring", stiffness: 80, damping: 18 };

// An exploded view of ROADWATCH. Decorative: About.jsx describes it in text.
// dug: holes made by the visitor. onRoad and onMap: the visitor makes a new one.
// shot: number of the photo being shown. stage: the layer it has reached.
// focus: index of the layer to bring forward. moving: false stops all motion.
const StackModel = ({ shot, dug, stage, focus, open, moving, onSelect, onRoad, onMap }) => {
  const reducedMotion = useReducedMotion();
  const rotateX = useSpring(useMotionValue(56), { stiffness: 50, damping: 18 });
  const rotateZ = useSpring(useMotionValue(-36), { stiffness: 50, damping: 18 });
  const pointer = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const move = (e) => {
      if (e.pointerType !== "mouse") return;
      pointer.current = { x: e.clientX / window.innerWidth - 0.5, y: e.clientY / window.innerHeight - 0.5 };
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => window.removeEventListener("pointermove", move);
  }, []);

  // The model sways by itself, and leans a little towards the mouse.
  useAnimationFrame((time) => {
    if (reducedMotion || !moving) return;
    rotateZ.set(-36 + Math.sin(time / 2600) * 7 + pointer.current.x * 10);
    rotateX.set(56 + Math.cos(time / 3400) * 2.5 - pointer.current.y * 7);
  });

  // Layers above the one in front lift out of the way.
  const heightOf = (i) => (open ? i * GAP + (i > focus ? LIFT : 0) : i * 8);
  const top = heightOf(FACES.length - 1);

  return (
    <div
      aria-hidden="true"
      className={`relative h-[390px] sm:h-[570px] flex items-end justify-center pb-8 sm:pb-10 pointer-events-none ${
        moving ? "" : "model-paused"
      }`}
      style={{ perspective: 1800 }}
    >
      <div className="origin-bottom scale-[0.54] sm:scale-[0.86]" style={{ transformStyle: "preserve-3d" }}>
        <motion.div className="relative" style={{ width: WIDTH, height: HEIGHT, rotateX, rotateZ, transformStyle: "preserve-3d" }}>
          {FACES.map(({ id, color, background, Face }, i) => (
            <motion.div
              key={id}
              onClick={() => onSelect(id)}
              className="absolute inset-0 rounded-2xl overflow-hidden cursor-pointer pointer-events-auto"
              style={{ background, border: `2px solid ${color}` }}
              initial={false}
              animate={{
                z: heightOf(i),
                opacity: !open || i === focus ? 1 : i > focus ? 0.2 : 0.75,
                boxShadow: open && i === focus ? `0 0 80px ${color}aa` : `0 0 0px ${color}00`,
              }}
              transition={reducedMotion ? { duration: 0 } : { ...spring, boxShadow: { duration: 0.4 }, opacity: { duration: 0.45 } }}
            >
              {/* A layer keeps the last photo until the new one arrives. */}
              <Face n={stage >= i ? shot : shot - 1} dug={dug} onRoad={onRoad} onMap={onMap} />
            </motion.div>
          ))}
          {WIRES.map((wire) => (
            <motion.div
              key={wire.color}
              className="absolute w-[3px] origin-top"
              style={{ left: wire.x, top: wire.y, rotateX: 90, background: `${wire.color}66` }}
              initial={false}
              animate={{ height: top, opacity: open ? 1 : 0 }}
              transition={reducedMotion ? { duration: 0 } : spring}
            >
              <span
                className="signal-pulse absolute -left-[4px] w-[11px] h-[26px] rounded-full"
                style={{ background: wire.color, boxShadow: `0 0 18px ${wire.color}`, animationDelay: wire.delay }}
              />
            </motion.div>
          ))}
        </motion.div>
      </div>
    </div>
  );
};

export default StackModel;
