import React, { useEffect, useRef, useState } from "react";
import { useInView, useReducedMotion } from "framer-motion";

const SLIDE_MS = 4000;

const roundButton =
  "absolute top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-black/60 hover:bg-black/80 text-white text-2xl flex items-center justify-center transition-colors";

// Auto-playing pictures with arrows, play/pause and a thumbnail for every one.
// onOpen: makes the picture clickable. keyboard: left/right arrow keys.
const ProjectSlideshow = ({
  images,
  index,
  onIndexChange,
  onOpen,
  keyboard = false,
  suspended = false,
  className = "",
}) => {
  const ref = useRef(null);
  const inView = useInView(ref);
  const reducedMotion = useReducedMotion();
  const [playing, setPlaying] = useState(!reducedMotion);
  const [hovered, setHovered] = useState(false);

  // Always call the latest handler, so a parent re-render never restarts the timer.
  const change = useRef(onIndexChange);
  change.current = onIndexChange;

  const count = images.length;
  const next = (index + 1) % count;
  const previous = (index - 1 + count) % count;

  useEffect(() => {
    if (!playing || hovered || suspended || !inView) return undefined;
    const timer = setTimeout(() => change.current(next), SLIDE_MS);
    return () => clearTimeout(timer);
  }, [playing, hovered, suspended, inView, next]);

  useEffect(() => {
    if (!keyboard) return undefined;
    const handleKey = (e) => {
      if (e.key === "ArrowRight") change.current(next);
      if (e.key === "ArrowLeft") change.current(previous);
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [keyboard, next, previous]);

  return (
    <div ref={ref} className={`w-full ${className}`}>
      <div
        className="relative w-full aspect-[16/10] overflow-hidden rounded-xl bg-[#0f4a35]"
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
      >
        {images.map((image, i) => {
          // Only the current picture and its neighbours are downloaded.
          if (i !== index && i !== next && i !== previous) return null;
          return (
            <img
              key={image.src}
              src={image.src}
              alt={i === index ? image.alt : ""}
              aria-hidden={i !== index}
              className={`absolute inset-0 w-full h-full object-contain transition-opacity duration-700 ${
                i === index ? "opacity-100" : "opacity-0"
              }`}
              loading="lazy"
              decoding="async"
            />
          );
        })}

        {onOpen && (
          <button
            type="button"
            onClick={onOpen}
            aria-label="Open a larger view of this picture"
            className="absolute inset-0 w-full h-full cursor-zoom-in"
          />
        )}
        <button
          type="button"
          onClick={() => onIndexChange(previous)}
          aria-label="Previous picture"
          className={`${roundButton} left-2 sm:left-3`}
        >
          <span aria-hidden="true">‹</span>
        </button>
        <button
          type="button"
          onClick={() => onIndexChange(next)}
          aria-label="Next picture"
          className={`${roundButton} right-2 sm:right-3`}
        >
          <span aria-hidden="true">›</span>
        </button>
      </div>

      <div className="mt-3 flex items-start justify-between gap-4 min-h-[63px] sm:min-h-[42px]">
        <p className="text-secondary text-[14px] leading-[21px]">
          {index + 1} / {count} · {images[index].alt}
        </p>
        <button
          type="button"
          onClick={() => setPlaying((p) => !p)}
          className="shrink-0 px-3 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white text-[13px] transition-colors"
        >
          {playing ? "Pause" : "Play"}
        </button>
      </div>

      <div className="mt-2 grid grid-cols-5 gap-2">
        {images.map((image, i) => (
          <button
            key={image.src}
            type="button"
            onClick={() => onIndexChange(i)}
            aria-label={`Show picture ${i + 1} of ${count}`}
            aria-current={i === index ? "true" : undefined}
            className={`aspect-[16/10] overflow-hidden rounded-md border-2 transition ${
              i === index ? "border-teal-400" : "border-transparent opacity-60 hover:opacity-100"
            }`}
          >
            <img
              src={image.thumb}
              alt=""
              className="w-full h-full object-cover"
              loading="lazy"
              decoding="async"
              width="240"
              height="150"
            />
          </button>
        ))}
      </div>
    </div>
  );
};

export default ProjectSlideshow;
