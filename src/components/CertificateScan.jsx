import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

import { certificates } from "../constants/certificates";

// Seconds: the paper lands, then the light crosses it from top to bottom.
const LAND_S = 0.5;
const SCAN_S = 2;

const LENS = 210;
const ZOOM = 2.2;

// `ink` is readable on the white paper, `light` on the dark page.
export const PARTS = {
  course: { name: "course", ink: "#6d28d9", light: "#a78bfa" },
  issuer: { name: "issued by", ink: "#0369a1", light: "#38bdf8" },
  date: { name: "date", ink: "#c2410c", light: "#fb923c" },
  name: { name: "name", ink: "#be185d" },
  proof: { name: "proof", ink: "#0f766e" },
  signed: { name: "signed", ink: "#475569" },
  courses: { name: "9 courses", ink: "#475569" },
};

const TAG_SIDES = {
  right: "left-full -top-[2px]",
  left: "right-full -top-[2px]",
  top: "bottom-full -left-[2px]",
  bottom: "top-full -left-[2px]",
};

// The front paper, and the next two peeking out behind it.
const PILE = [
  { x: 0, y: 0, rotate: 0, shade: 0 },
  { x: 12, y: 9, rotate: 2.2, shade: 0.55 },
  { x: -10, y: 12, rotate: -2, shade: 0.75 },
];

// The stage has the shape of the tallest picture, so it never changes size.
const STAGE_SHAPE = Math.min(...certificates.map(({ picture }) => picture.width / picture.height));

const middleOf = ([, top, , bottom]) => (top + bottom) / 200;

// When the light reaches a part, in seconds. Parts that are not printed come last.
export const foundAt = ({ parts }, part) => {
  const found = parts.find((item) => item.part === part);
  return LAND_S + SCAN_S * (found ? middleOf(found.box) : 1);
};

const Part = ({ part, box, tag = "right", kind, animated }) => {
  const [left, top, right, bottom] = box;
  const { name, ink } = PARTS[part];
  return (
    <span
      className={`absolute border-2 rounded-[3px] ${animated ? "scan-found" : ""}`}
      style={{
        left: `${left}%`,
        top: `${top}%`,
        width: `${right - left}%`,
        height: `${bottom - top}%`,
        borderColor: ink,
        background: `${ink}1c`,
        animationDelay: `${LAND_S + SCAN_S * middleOf(box)}s`,
      }}
    >
      {tag !== "none" && (
        <span
          className={`hidden sm:block absolute ${TAG_SIDES[tag]} px-1.5 rounded-[2px] text-white text-[12px] leading-[18px] font-semibold whitespace-nowrap`}
          style={{ background: ink }}
        >
          {part === "course" ? kind : name}
        </span>
      )}
    </span>
  );
};

const FrontPaper = ({ certificate, animated, onOpen }) => {
  const { title, kind = PARTS.course.name, picture, parts } = certificate;
  // Where the mouse is on the paper, and the size of the paper.
  const [lens, setLens] = useState(null);

  const look = (event) => {
    if (event.pointerType !== "mouse") return;
    const { left, top, width, height } = event.currentTarget.getBoundingClientRect();
    setLens({ x: event.clientX - left, y: event.clientY - top, width, height });
  };

  return (
    <>
      <div aria-hidden="true" className={`absolute inset-0 transition-opacity duration-200 ${lens ? "opacity-20" : ""}`}>
        {parts.map((item) => (
          <Part key={item.box.join()} {...item} kind={kind} animated={animated} />
        ))}
      </div>
      {animated && (
        <div aria-hidden="true" className="absolute inset-0 [clip-path:inset(0_-40px)]">
          <span className="scan-beam" style={{ animationDuration: `${SCAN_S}s`, animationDelay: `${LAND_S}s` }} />
        </div>
      )}
      {lens && (
        <div
          aria-hidden="true"
          className="absolute z-10 rounded-full ring-4 ring-white shadow-2xl bg-primary bg-no-repeat pointer-events-none"
          style={{
            width: LENS,
            height: LENS,
            left: lens.x - LENS / 2,
            top: lens.y - LENS / 2,
            backgroundImage: `url("${picture.src}")`,
            backgroundSize: `${lens.width * ZOOM}px ${lens.height * ZOOM}px`,
            backgroundPosition: `${LENS / 2 - lens.x * ZOOM}px ${LENS / 2 - lens.y * ZOOM}px`,
          }}
        />
      )}
      <button
        type="button"
        aria-label={`Open a larger view of the ${title} certificate`}
        className="absolute inset-0 w-full h-full cursor-zoom-in"
        onPointerMove={look}
        onPointerLeave={() => setLens(null)}
        onClick={() => {
          setLens(null);
          onOpen();
        }}
      />
    </>
  );
};

// A pile of the real certificates. A light reads the one on top and draws a box around every
// part it finds, like the detector in the cat waste project.
const CertificateScan = ({ index, animated, onOpen }) => (
  <div className="relative" style={{ aspectRatio: STAGE_SHAPE }}>
    <AnimatePresence initial={false}>
      {PILE.map(({ shade, ...place }, depth) => {
        const certificate = certificates[(index + depth) % certificates.length];
        const { title, picture } = certificate;
        return (
          <motion.div
            key={title}
            className="absolute inset-0 m-auto w-full rounded-[4px] shadow-[0_24px_60px_rgba(0,0,0,0.55)]"
            style={{ aspectRatio: picture.width / picture.height, zIndex: PILE.length - depth }}
            initial={{ ...place, y: place.y - 40, opacity: 0 }}
            animate={{ ...place, opacity: 1 }}
            exit={{ x: -140, rotate: -9, opacity: 0, zIndex: PILE.length + 1 }}
            transition={{ duration: animated ? LAND_S : 0, ease: "easeOut", zIndex: { duration: 0 } }}
          >
            <img
              src={picture.src}
              alt={depth === 0 ? `${title} certificate, issued to Alexander Maiso` : ""}
              className="w-full h-full rounded-[4px]"
              loading="lazy"
              decoding="async"
              width={picture.width}
              height={picture.height}
            />
            <span
              aria-hidden="true"
              className="absolute inset-0 rounded-[4px] bg-primary transition-opacity duration-500"
              style={{ opacity: shade }}
            />
            {depth === 0 && <FrontPaper certificate={certificate} animated={animated} onOpen={onOpen} />}
          </motion.div>
        );
      })}
    </AnimatePresence>
  </div>
);

export default CertificateScan;
