import React, { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion, useSpring, useTransform } from "framer-motion";

import { styles } from "../styles";
import { experiences, jobId } from "../constants/experiences";
import { projectId } from "../constants/projects";
import { SectionWrapper } from "../hoc";
import Tags from "./Tags";

// The same colors as the layers in the Overview.
const FIELD_COLORS = {
  cms: "#2dd4bf",
  iot: "#f472b6",
  fullstack: "#a78bfa",
  data: "#fb923c",
};

const linkClass = "inline-block py-1.5 lg:py-1 text-white text-[14px] lg:text-[15px] font-semibold underline underline-offset-4 hover:no-underline";

const Role = ({ role, reached, startOpen }) => {
  // Phones keep the details folded, so all jobs fit in a few screens. Wide screens always show them.
  const [open, setOpen] = useState(startOpen);
  const detailsId = `${jobId(role)}-details`;
  const color = FIELD_COLORS[role.field];

  return (
    <li id={jobId(role)} className="scroll-mt-28 relative pl-10 lg:pl-0 lg:grid lg:grid-cols-[210px_1fr] lg:gap-x-[88px]">
      <span
        aria-hidden="true"
        className="absolute left-0 lg:left-[242px] top-[5px] w-6 h-6 rounded-full border-[3px] transition-all duration-500"
        style={{
          borderColor: color,
          background: reached ? color : "#050816",
          boxShadow: reached ? `0 0 26px ${color}99` : "none",
        }}
      />
      <p className="font-bold text-[17px] leading-[34px] lg:text-right" style={{ color }}>
        <span className="lg:sticky lg:top-32">{role.date}</span>
      </p>

      <div>
        <h3 className="text-white font-bold text-[24px] leading-[31px] sm:text-[30px] sm:leading-[36px]">{role.company}</h3>
        <p className="mt-1 text-secondary text-[16px] leading-[25px]">
          <span className="text-white font-semibold">{role.title}</span>, {role.place}
        </p>
        <p className="mt-3 lg:mt-4 text-white-100 text-[16px] leading-[25px] lg:text-[17px] lg:leading-[27px] max-w-[38em]">{role.summary}</p>
        <div
          id={detailsId}
          className={`grid transition-[grid-template-rows,visibility] duration-500 lg:visible lg:grid-rows-[1fr] ${
            open ? "visible grid-rows-[1fr]" : "invisible grid-rows-[0fr]"
          }`}
        >
          <div className="overflow-hidden">
            <ul className="mt-4 space-y-1.5 text-secondary text-[15px] leading-[24px] max-w-[42em]">
              {role.points.map((point) => (
                <li key={point} className="flex gap-3">
                  <span aria-hidden="true" className="mt-[11px] w-3 h-[2px] shrink-0" style={{ background: color }} />
                  {point}
                </li>
              ))}
            </ul>
            <div className="mt-5">
              <Tags tags={role.tools} />
            </div>
          </div>
        </div>
        <div className={`mt-2 lg:mt-4 flex flex-wrap gap-x-4 lg:gap-x-6 ${role.project || role.site ? "" : "lg:hidden"}`}>
          <button
            type="button"
            onClick={() => setOpen((on) => !on)}
            aria-expanded={open}
            aria-controls={detailsId}
            aria-label={`${open ? "Hide" : "Show"} details of ${role.company}`}
            className={`lg:hidden ${linkClass}`}
            style={{ textDecorationColor: color }}
          >
            {open ? "Less" : "Details"}
          </button>
          {role.project && (
            <a
              href={`#${projectId({ name: role.project })}`}
              className={linkClass}
              style={{ textDecorationColor: color }}
              aria-label={`See the ${role.project} project`}
            >
              See the project
            </a>
          )}
          {role.site && (
            <a
              href={role.site}
              target="_blank"
              rel="noopener noreferrer"
              className={linkClass}
              style={{ textDecorationColor: color }}
              aria-label={`Visit the ${role.company} website (opens in a new tab)`}
            >
              Visit website ↗
            </a>
          )}
        </div>
      </div>
    </li>
  );
};

const Experience = () => {
  const listRef = useRef(null);
  const reducedMotion = useReducedMotion();
  // How many jobs the line has reached.
  const [reachedCount, setReachedCount] = useState(0);
  const fill = useSpring(0, { stiffness: 120, damping: 30 });
  const clipPath = useTransform(fill, (value) => `inset(0 0 ${(1 - value) * 100}% 0)`);

  // The line fills with color as the visitor scrolls through the jobs. The page scrolls
  // inside #root, not the window, so this listens to every scroll event on the page.
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const list = listRef.current;
      if (!list) return;
      const line = window.innerHeight * 0.65;
      const { top, height } = list.getBoundingClientRect();
      fill.set(Math.min(1, Math.max(0, (line - top) / height)));
      const jobs = [...list.querySelectorAll("ol > li")];
      setReachedCount(jobs.filter((job) => job.getBoundingClientRect().top < line).length);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    schedule();
    document.addEventListener("scroll", schedule, { capture: true, passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener("scroll", schedule, { capture: true });
      window.removeEventListener("resize", schedule);
    };
  }, [fill]);

  return (
    <>
      <p className={styles.sectionSubText}>What I have done so far</p>
      <h2
        className={`${styles.sectionHeadText} animate-text bg-gradient-to-r from-teal-500 via-purple-500 to-orange-500 bg-clip-text text-transparent font-black`}
      >
        Experience.
      </h2>
      <p className="mt-3 text-secondary text-[17px] max-w-3xl leading-[30px]">
        I started by checking LiDAR data for self-driving cars. Today I build online stores, learning platforms and IoT systems for companies in Canada and the Philippines.
      </p>

      <div ref={listRef} className="relative mt-9 lg:mt-14">
        <div aria-hidden="true" className="absolute left-[11px] lg:left-[253px] top-2 bottom-0 w-[2px] bg-white/15">
          <motion.div
            className="w-full h-full"
            style={{
              clipPath: reducedMotion ? "none" : clipPath,
              background: "linear-gradient(#2dd4bf, #2dd4bf 40%, #f472b6 55%, #a78bfa 70%, #2dd4bf 85%, #fb923c)",
            }}
          />
        </div>
        <ol className="space-y-9 lg:space-y-20">
          {experiences.map((role, index) => (
            <Role key={`${role.company}-${role.date}`} role={role} reached={reducedMotion || index < reachedCount} startOpen={index === 0} />
          ))}
        </ol>
      </div>
    </>
  );
};

export default SectionWrapper(Experience, "work");
