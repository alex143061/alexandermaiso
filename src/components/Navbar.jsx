import React, { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { AnimatePresence, motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "framer-motion";
import { FiDownload } from "react-icons/fi";

import { logo_white } from "../assets";
import { navLinks } from "../constants";
import { certificates } from "../constants/certificates";
import { experiences } from "../constants/experiences";
import { projects } from "../constants/projects";
import { toolGroups } from "../constants/technologies";
import { useMediaQuery } from "../hooks/useMediaQuery";
import resume from "../AlexanderMaiso_ComputerEngineer_Resume.pdf";

const pageLinks = [
  { title: "Blog", color: "#fbbf24", path: "/blog", paths: ["/blog"] },
  { title: "CRUD demo", color: "#fbbf24", path: "/login", paths: ["/login", "/register", "/dashboard"] },
];
const allLinks = [...navLinks, ...pageLinks];

// The small text next to a link in the phone menu.
const MENU_NOTES = {
  work: `${experiences.length} roles`,
  tech: `${toolGroups.flatMap((group) => group.tools).length} tools`,
  projects: `${projects.length} projects`,
  certifications: `${certificates.length} certificates`,
};

// The trace starts and ends this far from the sides of the bar, and steps up this much under a link.
const EDGE = 22;
const STEP = 7;

const clamp = (value) => Math.min(1, Math.max(0, value));

// Draws the trace along the bottom of the bar. `stops` are the left and right side of every link.
// Also returns how far along the trace every stop starts and ends.
const drawTrace = ({ width, height, stops }) => {
  const y = height - 1;
  let x = EDGE;
  let length = 0;
  let d = `M${x} ${y}`;
  const marks = stops.map(({ left, right }) => {
    d += `H${left - STEP}l${STEP} ${-STEP}H${right}l${STEP} ${STEP}`;
    const start = length + left - STEP - x + STEP * Math.SQRT2;
    const end = start + right - left;
    length = end + STEP * Math.SQRT2;
    x = right + STEP;
    return { start, end, shape: `M${left - STEP} ${y}l${STEP} ${-STEP}H${right}l${STEP} ${STEP}Z` };
  });
  return { d: `${d}H${width - EDGE}`, marks, total: length + width - EDGE - x };
};

// Where the visitor is on the home page. `position` is 0 at the top, 1 where the first section
// starts, 2 where the second one starts, and so on. `current` is the section, or -1 above the first.
const usePagePosition = (onHome) => {
  const position = useMotionValue(0);
  const [current, setCurrent] = useState(-1);

  useEffect(() => {
    if (!onHome) {
      setCurrent(-1);
      return undefined;
    }
    let frame = 0;
    const update = () => {
      frame = 0;
      const { scrollTop, scrollHeight, clientHeight } = document.getElementById("root");
      const tops = navLinks.map(({ id }) => document.getElementById(id)?.getBoundingClientRect().top ?? Infinity);
      // A section is reached when its top passes this line. The line sits at 30% of the screen, but
      // starts at the top on the first screen and ends at the bottom on the last one, so that the
      // spark starts at the logo and a short last section is reached too.
      const left = scrollHeight - clientHeight - scrollTop;
      const line = clientHeight * (0.3 * clamp(scrollTop / clientHeight) + 0.7 * clamp(1 - left / clientHeight));
      const reached = tops.filter((top) => top <= line + 1).length;
      const from = reached ? tops[reached - 1] : -scrollTop;
      const to = tops[reached] ?? scrollHeight - scrollTop;
      position.set(reached + clamp((line - from) / (to - from)));
      setCurrent(reached - 1);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    schedule();
    // The page scrolls inside #root, not the window, so this listens to every scroll on the page.
    window.addEventListener("scroll", schedule, true);
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule, true);
      window.removeEventListener("resize", schedule);
    };
  }, [onHome, position]);

  return { position, current };
};

// The bottom edge of the bar: a circuit trace. On the home page it fills with color from the logo
// to where the visitor is. On other pages only the link of that page is lit.
const Trace = ({ size, position, lit, pointed, onHome, lamp }) => {
  const pathRef = useRef(null);
  const reducedMotion = useReducedMotion();
  const smooth = useSpring(position, { stiffness: 240, damping: 38 });
  const { width, height, stops } = size;
  const { d, marks, total } = drawTrace(size);
  const colored = stops[navLinks.length - 1].right - EDGE;
  // With nothing lit, the lamp waits in the dark at the first link.
  const lampStop = stops[Math.max(0, lit)];
  const places = [0, ...marks.slice(0, navLinks.length).map(({ start }) => start), marks[navLinks.length - 1].end];

  const filled = useTransform(reducedMotion ? position : smooth, (value) => {
    const i = Math.min(Math.floor(value), places.length - 2);
    return places[i] + (places[i + 1] - places[i]) * clamp(value - i);
  });
  const dash = useTransform(filled, (length) =>
    onHome ? `${length} ${total}` : lit < 0 ? `0 ${total}` : `0 ${marks[lit].start} ${marks[lit].end - marks[lit].start} ${total}`
  );
  const pointAt = (length) => pathRef.current?.getPointAtLength(length) ?? { x: EDGE, y: height - 1 };
  const sparkX = useTransform(filled, (length) => pointAt(length).x);
  const sparkY = useTransform(filled, (length) => pointAt(length).y);

  return (
    <svg
      aria-hidden="true"
      fill="none"
      className="absolute inset-0 w-full h-full overflow-visible pointer-events-none"
      strokeLinejoin="round"
    >
      <defs>
        <linearGradient id="nav-signal" gradientUnits="userSpaceOnUse" x1={EDGE} x2={EDGE + colored}>
          {navLinks.map(({ id, color }, i) => (
            <stop key={id} offset={((stops[i].left + stops[i].right) / 2 - EDGE) / colored} stopColor={color} />
          ))}
        </linearGradient>
        <radialGradient id="nav-lamp">
          <stop className="transition-all duration-300" stopColor={allLinks[Math.max(0, lit)].color} stopOpacity="0.6" />
          <stop offset="1" className="transition-all duration-300" stopColor={allLinks[Math.max(0, lit)].color} stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* A lamp under the current link. The inner svg keeps its light inside the bar. */}
      {lamp && (
        <svg width={width} height={height - 1}>
          <motion.ellipse
            cy={height}
            ry={height * 0.95}
            fill="url(#nav-lamp)"
            initial={false}
            animate={{
              opacity: lit < 0 ? 0 : 1,
              cx: (lampStop.left + lampStop.right) / 2,
              rx: (lampStop.right - lampStop.left) / 2 + 26,
            }}
            transition={{ duration: reducedMotion ? 0 : 0.4, ease: "easeOut" }}
          />
        </svg>
      )}

      <path ref={pathRef} d={d} stroke="#ffffff" strokeOpacity="0.28" strokeWidth="1.5" />
      {marks.map(({ shape }, i) => (
        <path
          key={i}
          d={shape}
          fill={allLinks[i].color}
          className="transition-opacity duration-300"
          style={{ opacity: i === lit ? 0.8 : i === pointed ? 0.45 : 0 }}
        />
      ))}
      <motion.path d={d} stroke="url(#nav-signal)" strokeOpacity="0.2" strokeWidth="9" strokeDasharray={dash} />
      <motion.path d={d} stroke="url(#nav-signal)" strokeWidth="2.5" strokeDasharray={dash} />
      {onHome && (
        <motion.g style={{ x: sparkX, y: sparkY }}>
          <circle r="16" fill="#ffffff" fillOpacity="0.35" className="nav-spark" />
          <circle r="4" fill="#ffffff" />
        </motion.g>
      )}
      {/* When the page opens, a light runs along the whole trace once. */}
      {!reducedMotion && (
        <motion.path
          d={d}
          stroke="#ffffff"
          strokeWidth="3"
          strokeLinecap="round"
          strokeDasharray={`46 ${total + 46}`}
          initial={{ strokeDashoffset: 46 }}
          animate={{ strokeDashoffset: -total - 4 }}
          transition={{ duration: 1.7, delay: 0.7, ease: "easeInOut" }}
        />
      )}
    </svg>
  );
};

const ResumeButton = ({ className = "" }) => (
  <a
    href={resume}
    download
    className={`inline-flex items-center justify-center gap-2 px-4 rounded-lg bg-teal-400 hover:bg-teal-300 text-primary text-[15px] font-semibold transition-colors ${className}`}
  >
    <FiDownload aria-hidden="true" className="w-[18px] h-[18px]" />
    Resume
  </a>
);

const Navbar = () => {
  const barRef = useRef(null);
  const linkNodes = useRef([]);
  const menuButtonRef = useRef(null);
  const wasHome = useRef(false);
  const { pathname, hash, key } = useLocation();
  const reducedMotion = useReducedMotion();
  const wide = useMediaQuery("(min-width: 1024px)");
  const [size, setSize] = useState(null);
  const [open, setOpen] = useState(false);
  // The link under the mouse.
  const [pointed, setPointed] = useState(-1);

  const onHome = pathname === "/";
  const { position, current } = usePagePosition(onHome);
  // A page can have more pages under it, such as /blog/roadwatch.
  const page = pageLinks.findIndex(({ paths }) => paths.some((path) => `${pathname}/`.startsWith(`${path}/`)));
  // The lit link: a section on the home page, or the page itself.
  const lit = onHome ? current : page < 0 ? -1 : navLinks.length + page;

  // The trace follows the links, so it is measured again when they move or their font loads.
  useEffect(() => {
    const measure = () => {
      const bar = barRef.current.getBoundingClientRect();
      const stops = allLinks.map((_, i) => {
        if (wide) {
          const link = linkNodes.current[i].getBoundingClientRect();
          return { left: link.left - bar.left, right: link.right - bar.left };
        }
        // Small screens have no room for links, so the trace gets small, evenly spread steps.
        const middle = (bar.width * (i + 1)) / (allLinks.length + 1);
        return { left: middle - 8, right: middle + 8 };
      });
      setSize({ width: bar.width, height: bar.height, stops });
    };
    const observer = new ResizeObserver(measure);
    observer.observe(barRef.current);
    if (wide) linkNodes.current.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, [wide]);

  useEffect(() => {
    if (!open) return undefined;
    const closeOnEscape = (event) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      menuButtonRef.current.focus();
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [open]);

  // `key` is new after every click on a link, also when the address stays the same.
  useEffect(() => setOpen(false), [key, wide]);

  // Section links are normal addresses such as /#projects, so they can be shared and opened in a
  // new tab. On the home page they scroll ("auto" follows scroll-behavior in index.css), from
  // anywhere else they jump. "default" is the first page of the visit, which starts at the top.
  useEffect(() => {
    const behavior = onHome && wasHome.current ? "auto" : "instant";
    const section = onHome && document.getElementById(hash.slice(1));
    if (section) section.scrollIntoView({ behavior });
    else if (key !== "default") document.getElementById("root").scrollTo({ top: 0, behavior });
    wasHome.current = onHome;
  }, [key]);

  const linkClass = (isLit) =>
    `h-full flex items-center text-[14px] xl:text-[15px] font-medium whitespace-nowrap transition-colors ${
      isLit ? "text-white" : "text-secondary hover:text-white"
    }`;

  // On small screens the place on the page takes turns with the name.
  const label = wide || lit < 0 ? "Alexander Maiso" : allLinks[lit].title;

  return (
    <>
      <AnimatePresence>
        {open && (
          <motion.div
            className="fixed inset-0 z-[9990] bg-black/70 touch-none"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setOpen(false)}
          />
        )}
      </AnimatePresence>

      <motion.header
        className={`menu-bar fixed inset-x-0 top-3 sm:top-4 px-3 sm:px-6 ${open ? "z-[9991]" : "z-20"}`}
        initial={reducedMotion ? false : { y: -90 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
      >
        <nav aria-label="Main" className="relative max-w-[1192px] mx-auto">
          <div
            ref={barRef}
            className="relative h-14 lg:h-16 pl-3.5 pr-2 lg:px-5 flex items-center justify-between gap-5 rounded-2xl border border-white/10 bg-[#0d0a20]/90 backdrop-blur-md shadow-[0_12px_40px_rgba(0,0,0,0.45)]"
          >
            {size && <Trace size={size} position={position} lit={lit} pointed={pointed} onHome={onHome} lamp={wide} />}

            <Link
              to="/"
              replace={onHome}
              aria-label="Alexander Maiso, home"
              className="relative flex items-center rounded-md"
            >
              <img src={logo_white} alt="" className="w-[52px] h-[52px] lg:w-[60px] lg:h-[60px] object-contain" width="60" height="60" />
              <span aria-hidden="true" className="lg:hidden xl:block relative h-7 overflow-hidden">
                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.span
                    key={label}
                    className="block text-white text-[17px] leading-[28px] font-semibold whitespace-nowrap"
                    initial={{ y: 26, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: -26, opacity: 0 }}
                    transition={{ duration: reducedMotion ? 0 : 0.25 }}
                  >
                    {label}
                  </motion.span>
                </AnimatePresence>
              </span>
            </Link>

            <ul className="hidden lg:flex h-full gap-5">
              {navLinks.map(({ id, title }, i) => (
                <li key={id}>
                  <Link
                    ref={(node) => {
                      linkNodes.current[i] = node;
                    }}
                    to={`/#${id}`}
                    replace={onHome}
                    onMouseEnter={() => setPointed(i)}
                    onMouseLeave={() => setPointed(-1)}
                    aria-current={lit === i ? "true" : undefined}
                    className={linkClass(lit === i)}
                  >
                    {title}
                  </Link>
                </li>
              ))}
            </ul>

            <div className="hidden lg:flex h-full items-center gap-5">
              {pageLinks.map(({ title, path }, i) => (
                <Link
                  key={path}
                  ref={(node) => {
                    linkNodes.current[navLinks.length + i] = node;
                  }}
                  to={path}
                  onMouseEnter={() => setPointed(navLinks.length + i)}
                  onMouseLeave={() => setPointed(-1)}
                  aria-current={page === i ? "page" : undefined}
                  className={linkClass(page === i)}
                >
                  {title}
                </Link>
              ))}
              <ResumeButton className="h-10" />
            </div>

            <button
              ref={menuButtonRef}
              type="button"
              onClick={() => setOpen((on) => !on)}
              aria-expanded={open}
              aria-controls="site-menu"
              aria-label={open ? "Close menu" : "Open menu"}
              className="lg:hidden relative w-11 h-11 rounded-xl hover:bg-white/10 transition-colors"
            >
              {[-6, 0, 6].map((y) => (
                <motion.span
                  key={y}
                  className="absolute left-[11px] top-[21px] w-[22px] h-[2px] rounded-full bg-white"
                  initial={false}
                  animate={open ? { y: 0, rotate: Math.sign(y) * 45, opacity: y ? 1 : 0 } : { y, rotate: 0, opacity: 1 }}
                  transition={{ duration: reducedMotion ? 0 : 0.2 }}
                />
              ))}
            </button>
          </div>

          <AnimatePresence>
            {open && (
              <motion.div
                id="site-menu"
                className="absolute right-0 top-full mt-2.5 w-full sm:w-[380px] max-h-[calc(100vh-96px)] overflow-y-auto overscroll-contain p-4 rounded-2xl border border-white/10 bg-[#0d0a20] shadow-2xl"
                initial={{ opacity: 0, y: -14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -14 }}
                transition={{ duration: reducedMotion ? 0 : 0.2 }}
              >
                <ul className="relative">
                  {/* The same trace as in the bar, from the first section to the last. */}
                  <li aria-hidden="true" className="absolute left-[13px] top-[26px] bottom-[26px] w-[2px] bg-white/20">
                    <span
                      className="block w-full h-full"
                      style={{
                        background: `linear-gradient(${navLinks.map(({ color }) => color).join()})`,
                        clipPath: `inset(0 0 ${100 - (Math.max(0, current) / (navLinks.length - 1)) * 100}% 0)`,
                      }}
                    />
                  </li>
                  {navLinks.map(({ id, title, color }, i) => (
                    <li key={id} className="relative">
                      <Link
                        to={`/#${id}`}
                        replace={onHome}
                        aria-current={lit === i ? "true" : undefined}
                        className="h-[52px] flex items-center gap-4 pr-2 rounded-lg hover:bg-white/5 transition-colors"
                      >
                        <span
                          aria-hidden="true"
                          className="ml-2 w-3 h-3 rounded-full border-2 bg-[#0d0a20]"
                          style={{
                            borderColor: color,
                            background: i <= current ? color : undefined,
                            boxShadow: lit === i ? `0 0 16px 3px ${color}` : undefined,
                          }}
                        />
                        <span className="flex-1 text-white text-[18px] font-semibold">{title}</span>
                        <span className="text-secondary text-[14px]">{MENU_NOTES[id]}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
                <ResumeButton className="mt-3 h-12 w-full" />
                <div className="mt-3 grid grid-cols-2 gap-3">
                  {pageLinks.map(({ title, path }, i) => (
                    <Link
                      key={path}
                      to={path}
                      aria-current={page === i ? "page" : undefined}
                      className="h-12 flex items-center justify-center rounded-lg bg-white/10 hover:bg-white/20 text-white text-[15px] transition-colors"
                    >
                      {title}
                    </Link>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </nav>
      </motion.header>
    </>
  );
};

export default Navbar;
