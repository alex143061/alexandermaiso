import React, { useEffect, useRef, useState } from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";

import { projectId } from "../constants/projects";

const STEPS = [
  { title: "Take a photo", text: "I see a pothole and press the button on my device." },
  { title: "Send it", text: "The photo and its location go online over Wi-Fi." },
  { title: "See it on the map", text: "A new pin shows where the road needs fixing." },
];
const STEP_MS = [2400, 2400, 3400];

// Where the potholes are on the map. Every round adds the next one, then the map starts again.
const SPOTS = [
  { x: 74, y: 70 },
  { x: 236, y: 142 },
  { x: 150, y: 70 },
  { x: 110, y: 142 },
  { x: 268, y: 70 },
];

const AMBER = "#fbbf24";

const Photo = () => (
  <g>
    <rect x="-34" y="-26" width="68" height="52" rx="5" fill="#ffffff" />
    <rect x="-28" y="-20" width="56" height="40" rx="2" fill="#4b5068" />
    <path d="M-17 1C-12 -9 13 -10 18 0C20 9 -15 11 -17 1Z" fill="#14121f" />
  </g>
);

const Pin = ({ color }) => (
  <g>
    <path d="M0 0C-5 -13 -17 -20 -17 -34A17 17 0 0 1 17 -34C17 -20 5 -13 0 0Z" fill={color} />
    <circle cy="-34" r="6" fill="#14121f" />
  </g>
);

// `playing`: this step is running now. Otherwise the picture stands still.
const RoadPicture = ({ playing }) => (
  <>
    <rect y="112" width="320" height="88" fill="#3a3e55" />
    <path d="M0 156H92M228 156H320" stroke="#ffffff" strokeOpacity="0.55" strokeWidth="5" strokeDasharray="30 18" />
    <path d="M160 74L104 180H216Z" fill={AMBER} opacity="0.16" />
    <path d="M116 156C124 140 142 146 158 139C178 134 204 143 206 155C206 170 180 168 162 173C140 176 114 170 116 156Z" fill="#14121f" />
    <motion.path
      d="M160 74L104 180H216Z"
      fill="#ffffff"
      initial={{ opacity: 0 }}
      animate={{ opacity: playing ? [0, 0, 0.9, 0] : 0 }}
      transition={{ duration: 1.5, times: [0, 0.55, 0.62, 1] }}
    />
    <rect x="112" y="22" width="96" height="52" rx="9" fill="#e8e9f3" />
    <circle cx="160" cy="50" r="16" fill="#14121f" />
    <circle cx="160" cy="50" r="7" fill="#5b6b9a" />
    <motion.rect
      x="180"
      width="20"
      height="10"
      rx="3"
      fill={AMBER}
      initial={{ y: 13 }}
      animate={{ y: playing ? [13, 13, 19, 13] : 13 }}
      transition={{ duration: 1.3, times: [0, 0.5, 0.65, 1] }}
    />
  </>
);

const SendPicture = ({ playing }) => (
  <>
    <path d="M70 138C110 80 150 72 196 84" fill="none" stroke="#ffffff" strokeOpacity="0.4" strokeWidth="4" strokeDasharray="2 12" strokeLinecap="round" />
    <path d="M214 118a28 28 0 0 1 4-55 38 38 0 0 1 72 8 24 24 0 0 1-2 47z" fill="#e8e9f3" />
    <motion.g
      initial={false}
      animate={playing ? { x: [70, 118, 180, 250], y: [138, 98, 84, 92], scale: [1, 1, 0.9, 0.62] } : { x: 70, y: 138, scale: 1 }}
      transition={{ duration: playing ? 1.7 : 0, delay: playing ? 0.3 : 0, ease: "easeInOut" }}
    >
      <Photo />
      <g transform="translate(30 -14) scale(0.7)">
        <Pin color={AMBER} />
      </g>
    </motion.g>
  </>
);

const MapPicture = ({ pins, fresh }) => (
  <>
    <rect width="320" height="200" fill="#1c3b3f" />
    <path d="M0 70H320M0 142H320M50 0V200M192 0V200" stroke="#55777a" strokeWidth="15" />
    {SPOTS.slice(0, pins).map(({ x, y }, i) => {
      const isNew = fresh && i === pins - 1;
      return (
        <g key={x} transform={`translate(${x} ${y})`}>
          <motion.g
            initial={{ y: -60, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ type: "spring", stiffness: 200, damping: 14 }}
          >
            {/* The tip of the pin is at 0, 0, so it stays on the road when the pin is larger. */}
            <g transform={`scale(${isNew ? 1.35 : 1})`}>
              <Pin color={isNew ? AMBER : "#ffffff"} />
            </g>
          </motion.g>
        </g>
      );
    })}
  </>
);

// ROADWATCH in three pictures, played one after another. A click on a picture plays that step.
const PotholeStory = () => {
  const ref = useRef(null);
  const inView = useInView(ref, { amount: 0.3 });
  const reducedMotion = useReducedMotion();
  const [playing, setPlaying] = useState(true);
  // `round` counts the potholes. The map already has one pin when the story starts.
  const [{ step, round }, setStory] = useState({ step: 0, round: 1 });

  const moving = playing && inView && !reducedMotion;

  useEffect(() => {
    if (!moving) return undefined;
    const timer = setTimeout(
      () => setStory((now) => (now.step === 2 ? { step: 0, round: now.round + 1 } : { ...now, step: now.step + 1 })),
      STEP_MS[step]
    );
    return () => clearTimeout(timer);
  }, [moving, step, round]);

  const shown = reducedMotion ? 2 : step;
  const before = ((round - 1) % (SPOTS.length - 1)) + 1;
  const pictures = [
    <RoadPicture playing={moving && step === 0} />,
    <SendPicture playing={moving && step === 1} />,
    <MapPicture pins={shown === 2 ? before + 1 : before} fresh={shown === 2} />,
  ];

  return (
    <div ref={ref} className="rounded-2xl border border-white/10 bg-[#0d0a20] p-5 sm:p-8">
      <div className="flex flex-wrap items-start justify-between gap-x-8 gap-y-4">
        <div>
          <h3 className="text-white font-bold text-[24px] leading-[31px] sm:text-[32px] sm:leading-[40px]">
            How my pothole reporter works
          </h3>
          <p className="mt-2 text-secondary text-[16px] leading-[26px] max-w-[40em]">
            ROADWATCH is a real device I built. These drawings show what it does.
          </p>
        </div>
        {!reducedMotion && (
          <button
            type="button"
            onClick={() => setPlaying((on) => !on)}
            aria-label={playing ? "Pause the pothole story" : "Play the pothole story"}
            className="px-5 h-11 rounded-lg bg-white/10 hover:bg-white/20 text-white text-[15px] transition-colors"
          >
            {playing ? "Pause" : "Play"}
          </button>
        )}
      </div>

      <ol className="mt-6 sm:mt-8 grid md:grid-cols-3 gap-6 lg:gap-8">
        {STEPS.map(({ title, text }, i) => {
          const active = i === shown;
          return (
            <li key={title}>
              <button
                type="button"
                onClick={() => {
                  setStory((now) => ({ ...now, step: i }));
                  setPlaying(true);
                }}
                aria-current={active ? "step" : undefined}
                className="block w-full text-left rounded-xl"
              >
                <svg
                  viewBox="0 0 320 200"
                  aria-hidden="true"
                  className="block w-full rounded-xl bg-[#232842] transition-[box-shadow,opacity] duration-300"
                  style={{ boxShadow: active ? `0 0 0 3px ${AMBER}` : "0 0 0 1px #ffffff1f", opacity: active ? 1 : 0.6 }}
                >
                  {pictures[i]}
                </svg>
                <span className="mt-4 flex gap-3">
                  <span
                    className="w-8 h-8 shrink-0 rounded-full flex items-center justify-center text-[16px] font-bold transition-colors duration-300"
                    style={{ background: active ? AMBER : "#ffffff1f", color: active ? "#050816" : "#ffffff" }}
                  >
                    {i + 1}
                  </span>
                  <span>
                    <span className="block text-white font-bold text-[19px] leading-[32px]">{title}</span>
                    <span className="block mt-1 text-secondary text-[16px] leading-[25px]">{text}</span>
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ol>

      <a
        href={`#${projectId({ name: "ROADWATCH" })}`}
        className="mt-6 inline-block py-1 text-white text-[16px] font-semibold underline underline-offset-4 decoration-amber-400 hover:no-underline"
      >
        See the real device
      </a>
    </div>
  );
};

export default PotholeStory;
