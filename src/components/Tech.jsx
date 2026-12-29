import React, { useEffect, useRef, useState } from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";

import { styles } from "../styles";
import { SectionWrapper } from "../hoc";
import { useMediaQuery } from "../hooks/useMediaQuery";
import { places, toolbox, toolGroups } from "../constants/technologies";

const STEP_MS = 2600;
const RESUME_MS = 4000;

const allTools = toolGroups.flatMap((group) => group.tools);

// The order of the automatic tour: one tool from each group in turn, so the light
// jumps around the board.
const mostTools = Math.max(...toolGroups.map((group) => group.tools.length));
const TOUR = Array.from({ length: mostTools }, (_, i) => toolGroups.map((group) => group.tools[i]))
  .flat()
  .filter(Boolean);

// Draws every wire like a trace on a circuit board: down from the tool, along the gap
// under its row, up or down the bus, then into the project. `boxOf` gives the position
// of a tool or project on the board.
// `compact`: phones have a narrower gap between the tools and the projects.
const routeWires = (tools, placeNames, boxOf, compact) => {
  const starts = tools.map((tool) => {
    const box = boxOf(tool.name);
    return { tool, x: box.left + box.width / 2, y: box.bottom };
  });

  // Wires that share a gap run side by side, with the leftmost tool on the lowest lane.
  const wires = starts.map((start) => {
    const sameRow = starts.filter((other) => Math.abs(other.y - start.y) < 2);
    const lane = sameRow.filter((other) => other.x > start.x).length;
    return { ...start, gapY: start.y + 6 + lane * Math.min(4, 12 / Math.max(1, sameRow.length - 1)) };
  });

  return placeNames.flatMap((name) => {
    const box = boxOf(name);
    const pad = { x: box.left + box.width / 2, y: box.top + box.height / 2 };
    // The farthest tool takes the bus lane next to the projects, so wires do not cross.
    return [...wires]
      .sort((a, b) => Math.abs(b.gapY - pad.y) - Math.abs(a.gapY - pad.y))
      .map(({ tool, x, y, gapY }, lane) => {
        const busX = pad.x - (compact ? 13 + lane * Math.min(3, 12 / wires.length) : 34 + lane * 7);
        const rise = pad.y - gapY;
        const bend = Math.min(10, Math.abs(rise) / 2);
        const turn = Math.sign(rise) * bend;
        return {
          id: `${tool.name} to ${name}`,
          color: tool.color,
          d: `M${x} ${y}V${gapY - 4}l4 4H${busX - bend}l${bend} ${turn}V${pad.y - turn}l${bend} ${turn}H${pad.x}`,
        };
      });
  });
};

const PlaceLink = ({ name, className }) => {
  const { href } = places.find((place) => place.name === name);
  return href ? (
    <a href={href} className={`${className} underline-offset-4 hover:underline`}>
      {name}
    </a>
  ) : (
    <span className={className}>{name}</span>
  );
};

const Tool = ({ tool, lit, nodeRef, ...props }) => (
  <button
    ref={nodeRef}
    type="button"
    className="relative z-10 h-10 w-10 lg:h-11 lg:w-auto lg:px-3 flex items-center justify-center gap-2.5 rounded-lg border text-white text-[15px] font-semibold whitespace-nowrap transition-all duration-300"
    style={{
      background: lit ? `linear-gradient(${tool.color}33, ${tool.color}33), #0d0a20` : "#0d0a20",
      borderColor: lit ? tool.color : "#ffffff24",
      boxShadow: lit ? `0 0 26px ${tool.color}59` : "0 0 0 transparent",
    }}
    {...props}
  >
    <tool.Icon aria-hidden="true" className="w-5 h-5 shrink-0" style={{ color: tool.color }} />
    <span className="sr-only lg:not-sr-only">{tool.name}</span>
    <span className="sr-only">, used in {tool.usedIn.join(", ")}</span>
  </button>
);

const Tech = () => {
  const boardRef = useRef(null);
  const nodes = useRef({});
  const resumeTimer = useRef(0);
  const reducedMotion = useReducedMotion();
  // Small screens show the tools as icons, with the name of the lit one above the board.
  const wide = useMediaQuery("(min-width: 1024px)");
  const seen = useInView(boardRef, { once: true, amount: 0.2 });
  const inView = useInView(boardRef);
  const [playing, setPlaying] = useState(true);
  const [step, setStep] = useState(0);
  // What the visitor points at: { type: "tool" or "place", name }.
  const [pointed, setPointed] = useState(null);
  const [boardSize, setBoardSize] = useState("");
  // The drawn wires, and what they belong to. Old wires stay until the new ones are ready.
  const [wiring, setWiring] = useState({ key: "", wires: [] });

  const active = pointed ?? (seen ? { type: "tool", name: TOUR[step % TOUR.length].name } : null);
  const activeKey = active ? `${active.type} ${active.name}` : "";
  const litTools = allTools.filter((tool) =>
    active?.type === "place" ? tool.usedIn.includes(active.name) : tool.name === active?.name
  );
  const litPlaces = active?.type === "place" ? [active.name] : litTools[0]?.usedIn ?? [];
  const padColor = active?.type === "place" ? "#ffffff" : litTools[0]?.color;

  const LitIcon = litTools[0]?.Icon;

  const moving = playing && inView && !reducedMotion;
  const touring = moving && !pointed;

  useEffect(() => {
    if (!touring) return undefined;
    const timer = setTimeout(() => setStep((count) => count + 1), STEP_MS);
    return () => clearTimeout(timer);
  }, [touring, step]);

  useEffect(() => () => clearTimeout(resumeTimer.current), []);

  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => {
      setBoardSize(`${Math.round(entry.contentRect.width)} ${Math.round(entry.contentRect.height)}`);
    });
    observer.observe(boardRef.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!litTools.length) {
      setWiring({ key: "", wires: [] });
      return;
    }
    const board = boardRef.current.getBoundingClientRect();
    const boxOf = (name) => {
      const { left, top, width, height } = nodes.current[name].getBoundingClientRect();
      return { left: left - board.left, top: top - board.top, bottom: top - board.top + height, width, height };
    };
    setWiring({ key: activeKey, wires: routeWires(litTools, litPlaces, boxOf, !wide) });
    // litTools and litPlaces only change together with activeKey.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeKey, wide, boardSize]);

  // Pointing at something holds it. The tour goes on a moment after the visitor leaves.
  const point = (type, name) => {
    clearTimeout(resumeTimer.current);
    setPointed({ type, name });
  };
  const release = () => {
    clearTimeout(resumeTimer.current);
    resumeTimer.current = setTimeout(() => setPointed(null), RESUME_MS);
  };
  const pointing = (type, name) => ({
    onMouseEnter: () => point(type, name),
    onMouseLeave: release,
    onFocus: () => point(type, name),
    onBlur: release,
  });

  return (
    <>
      <p className={styles.sectionSubText}>My tools</p>
      <h2
        className={`${styles.sectionHeadText} animate-text bg-gradient-to-r from-teal-500 via-purple-500 to-orange-500 bg-clip-text text-transparent font-black`}
      >
        Technologies.
      </h2>
      <div className="mt-3 flex items-end justify-between gap-10">
        <p className="text-secondary text-[17px] max-w-3xl leading-[30px]">
          The tools behind my projects and jobs.{" "}
          {wide
            ? "Point at a tool to see where I used it, or at a project to see what it was built with."
            : "Tap a tool to see where I used it, or tap a project to open it."}
        </p>
        {wide && !reducedMotion && (
          <button
            type="button"
            onClick={() => setPlaying((on) => !on)}
            aria-label={playing ? "Pause the wiring animation" : "Play the wiring animation"}
            className="shrink-0 px-5 h-11 rounded-lg bg-white/10 hover:bg-white/20 text-white text-[15px] transition-colors"
          >
            {playing ? "Pause" : "Play"}
          </button>
        )}
      </div>

      <div
        ref={boardRef}
        className={`relative mt-7 lg:mt-12 grid grid-cols-[132px_minmax(0,1fr)] gap-x-[34px] lg:grid-cols-[minmax(0,1fr)_246px] lg:gap-x-[96px] ${moving ? "" : "model-paused"}`}
      >
        <svg aria-hidden="true" className="absolute inset-0 w-full h-full overflow-visible pointer-events-none" fill="none">
          {wiring.wires.map((wire) => (
            <g key={`${wiring.key}: ${wire.id}`} strokeLinejoin="round">
              <motion.g
                initial={reducedMotion ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.45, duration: 0.3 }}
              >
                <path d={wire.d} stroke={wire.color} strokeWidth="9" strokeOpacity="0.14" />
              </motion.g>
              <motion.path
                d={wire.d}
                stroke={wire.color}
                strokeWidth="2.5"
                initial={reducedMotion ? false : { pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.6, ease: "easeInOut" }}
              />
              {!reducedMotion && <path d={wire.d} stroke="#ffffff" strokeWidth="5" className="wire-signal" />}
            </g>
          ))}
        </svg>

        {/* Phones: the name of the lit tool stays in view while the board scrolls by. */}
        <div className="lg:hidden col-span-2 sticky top-[76px] z-20 mb-5 h-12 pl-3 pr-1.5 flex items-center gap-2.5 rounded-xl border border-white/10 bg-[#0d0a20]/95">
          {litTools[0] && (
            <p className="flex items-center gap-2.5 min-w-0 text-white text-[15px] font-semibold whitespace-nowrap">
              <LitIcon aria-hidden="true" className="w-6 h-6 shrink-0" style={{ color: litTools[0].color }} />
              {litTools[0].name}
              <span className="text-secondary font-normal">
                in {litPlaces.length} {litPlaces.length === 1 ? "place" : "places"}
              </span>
            </p>
          )}
          {!reducedMotion && (
            <button
              type="button"
              onClick={() => setPlaying((on) => !on)}
              aria-label={playing ? "Pause the wiring animation" : "Play the wiring animation"}
              className="ml-auto shrink-0 px-3.5 h-9 rounded-lg bg-white/10 text-white text-[14px]"
            >
              {playing ? "Pause" : "Play"}
            </button>
          )}
        </div>

        <div className="space-y-5 lg:space-y-7">
          {toolGroups.map((group) => {
            return (
              <div key={group.name} className="lg:grid lg:grid-cols-[100px_minmax(0,1fr)] lg:gap-x-4">
                <h3 className="text-white font-bold text-[17px] leading-[26px] lg:pt-[9px]">{group.name}</h3>
                <ul className="mt-2 lg:mt-0 flex flex-wrap gap-x-1.5 gap-y-4 lg:gap-2.5 lg:gap-y-5">
                  {group.tools.map((tool) => (
                    <li key={tool.name}>
                      <Tool
                        tool={tool}
                        lit={litTools.includes(tool)}
                        nodeRef={(node) => {
                          nodes.current[tool.name] = node;
                        }}
                        onClick={() => {
                          point("tool", tool.name);
                          if (!wide) release();
                        }}
                        {...(wide ? pointing("tool", tool.name) : {})}
                      />
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>

        <ul className="flex flex-col justify-between" aria-label="Projects and jobs">
          {places.map(({ name }) => {
            const lit = litPlaces.includes(name);
            return (
              <li key={name} className="relative z-10 flex items-center gap-2.5 lg:gap-4" {...(wide ? pointing("place", name) : {})}>
                <span
                  ref={(node) => {
                    nodes.current[name] = node;
                  }}
                  aria-hidden="true"
                  className="w-3 h-3 shrink-0 rounded-full border-2 transition-all duration-300"
                  style={{
                    borderColor: lit ? padColor : "#ffffff40",
                    background: lit ? padColor : "#050816",
                    boxShadow: lit ? `0 0 18px ${padColor}` : "0 0 0 transparent",
                    transitionDelay: lit && !reducedMotion ? "0.45s" : "0s",
                  }}
                />
                <PlaceLink
                  name={name}
                  className={`py-1 text-[13px] leading-[17px] lg:text-[15px] lg:leading-[24px] font-medium transition-colors duration-300 ${
                    lit ? "text-white" : "text-secondary"
                  }`}
                />
              </li>
            );
          })}
        </ul>
      </div>

      <div className="mt-12 lg:mt-14 lg:grid lg:grid-cols-[100px_minmax(0,1fr)] lg:gap-x-4">
        <h3 className="text-white font-bold text-[17px] leading-[26px]">Also in my toolbox</h3>
        <ul className="mt-4 lg:mt-0 flex flex-wrap items-center gap-x-7 gap-y-3">
          {toolbox.map(({ name, icon }) => (
            <li key={name} className="flex items-center gap-2.5 text-secondary text-[15px]">
              <img
                src={icon}
                alt=""
                className="w-[22px] h-[22px] object-contain"
                loading="lazy"
                decoding="async"
                width="22"
                height="22"
              />
              {name}
            </li>
          ))}
        </ul>
      </div>
    </>
  );
};

export default SectionWrapper(Tech, "tech");
