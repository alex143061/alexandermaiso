import React, { useCallback, useEffect, useRef, useState } from "react";
import { useInView, useReducedMotion } from "framer-motion";

// Every drawing in the blog is 500 units high. Its width follows the space it gets, and x = 0 is
// the middle. A drawing is a small simulation: `step(dt)` moves it on, `draw()` shows it.
export const HEIGHT = 500;
const STEP = 1 / 30;

export const INK = "#050816";

export const clamp = (value, low = 0, high = 1) => Math.min(high, Math.max(low, value));
export const mix = (from, to, amount) => from + (to - from) * amount;
export const smooth = (from, to, rate, dt) => from + (to - from) * (1 - Math.exp(-rate * dt));
export const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
// Goes a little too far and comes back.
export const spring = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : 1 + 2 ** (-10 * t) * Math.sin((t * 10 - 0.75) * 2.094));

// One clock moves all drawings on the page. While the page scrolls, and on computers that cannot
// keep up, they take turns, so that scrolling stays smooth.
const drawings = new Set();
let frame = 0;
let last = 0;
let pace = 16; // average time between two frames, in milliseconds
let scrolled = -1000;
let slowUntil = 0;

const tick = (now) => {
  frame = requestAnimationFrame(tick);
  const gap = Math.min(50, now - last);
  last = now;
  pace += (gap - pace) * 0.03;
  if (pace > 22) {
    slowUntil = now + 8000;
    pace = 16;
  }
  const rest = now < slowUntil || now - scrolled < 200 ? 25 : 10.5;
  [...drawings]
    .filter((drawing) => now - drawing.last >= rest)
    .sort((a, b) => a.last - b.last)
    .slice(0, Math.ceil((drawings.size * gap) / rest))
    .forEach((drawing) => {
      drawing.move(clamp((now - drawing.last) / 1000, 0, 0.05));
      drawing.last = now;
    });
};

const onScroll = () => {
  scrolled = performance.now();
};

const joinClock = (move) => {
  const drawing = { move, last: performance.now() };
  if (!drawings.size) {
    last = performance.now();
    frame = requestAnimationFrame(tick);
    document.addEventListener("scroll", onScroll, { capture: true, passive: true });
  }
  drawings.add(drawing);
  return () => {
    drawings.delete(drawing);
    if (drawings.size) return;
    cancelAnimationFrame(frame);
    document.removeEventListener("scroll", onScroll, { capture: true });
  };
};

export const useStage = ({ playing, step, draw, warmUp = 3 }) => {
  const box = useRef(null);
  const [width, setWidth] = useState(760);
  const inView = useInView(box, { margin: "60px" });
  const reducedMotion = useReducedMotion();
  const live = playing && inView && !reducedMotion;
  const latest = useRef(null);
  latest.current = { step, draw };

  // Moves the drawing on by some seconds at once.
  const skip = useCallback((seconds) => {
    for (let time = 0; time < seconds; time += STEP) latest.current.step(STEP);
    latest.current.draw();
  }, []);

  useEffect(() => {
    const observer = new ResizeObserver(([{ contentRect }]) => {
      if (contentRect.height) setWidth(Math.round((contentRect.width / contentRect.height) * HEIGHT));
    });
    observer.observe(box.current);
    return () => observer.disconnect();
  }, []);

  // The first picture is already in the middle of something.
  useEffect(() => skip(warmUp), [skip, warmUp]);
  useEffect(() => latest.current.draw(), [width]);

  useEffect(() => {
    if (!live) return undefined;
    return joinClock((dt) => {
      latest.current.step(dt);
      latest.current.draw();
    });
  }, [live]);

  // A drawing that stands still answers a click by showing the result right away.
  const answer = (seconds) => {
    if (!live) skip(seconds);
  };

  return { box, width, live, answer };
};

// The drawing with its one button. `onPress` gets the place of a click, in the units of the drawing.
export const Stage = ({ stage, label, action, onAction, onPress, children, ...events }) => (
  <div ref={stage.box} className="absolute inset-0">
    <svg
      viewBox={`${-stage.width / 2} 0 ${stage.width} ${HEIGHT}`}
      role="img"
      aria-label={label}
      className="block w-full h-full select-none will-change-transform [contain:strict]"
      onClick={onPress && ((event) => onPress(placeOf(event, stage.width)))}
      {...events}
    >
      {children}
    </svg>
    <button
      type="button"
      onClick={onAction}
      className="absolute left-3 bottom-3 sm:left-4 sm:bottom-4 px-5 h-11 rounded-lg bg-primary hover:bg-[#1d1742] text-white text-[15px] font-semibold transition-colors"
    >
      {action}
    </button>
  </div>
);

export const placeOf = (event, width) => {
  const { left, top, width: w, height: h } = event.currentTarget.getBoundingClientRect();
  return { x: ((event.clientX - left) / w - 0.5) * width, y: ((event.clientY - top) / h) * HEIGHT };
};
