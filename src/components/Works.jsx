import React, { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { motion, useReducedMotion } from "framer-motion";
import { useLocation } from "react-router-dom";

import { styles } from "../styles";
import { github, close } from "../assets";
import { SectionWrapper } from "../hoc";
import { projects, projectId } from "../constants/projects";
import ProjectSlideshow from "./ProjectSlideshow";
import Tags from "./Tags";

const Highlights = ({ items, className = "" }) => (
  <ul className={`space-y-1.5 text-white-100 ${className}`}>
    {items.map((item) => (
      <li key={item} className="flex gap-2.5">
        <span aria-hidden="true" className="text-teal-400 font-bold">
          ✓
        </span>
        <span>{item}</span>
      </li>
    ))}
  </ul>
);

const linkClass =
  "inline-flex items-center gap-2 px-4 h-10 rounded-lg text-[14px] font-semibold transition-colors";

// Each button only renders when the project actually has that link.
const ProjectLinks = ({ project }) => {
  if (!project.liveUrl && !project.codeUrl && !project.articleUrl) return null;
  return (
    <div className="flex flex-wrap gap-3">
      {project.liveUrl && (
        <a
          href={project.liveUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Visit the live site for ${project.name} (opens in a new tab)`}
          className={`${linkClass} bg-teal-400 hover:bg-teal-300 text-primary`}
        >
          View live site <span aria-hidden="true">↗</span>
        </a>
      )}
      {project.articleUrl && (
        <a
          href={project.articleUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Read the article about ${project.name} (opens in a new tab)`}
          className={`${linkClass} bg-teal-400 hover:bg-teal-300 text-primary`}
        >
          Read the article <span aria-hidden="true">↗</span>
        </a>
      )}
      {project.codeUrl && (
        <a
          href={project.codeUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`View the source code for ${project.name} (opens in a new tab)`}
          className={`${linkClass} bg-white/10 hover:bg-white/20 text-white`}
        >
          <img src={github} alt="" aria-hidden="true" className="w-5 h-5 object-contain" width="20" height="20" />
          View code
        </a>
      )}
    </div>
  );
};

const ProjectModal = ({ project, slide, onSlideChange, onClose }) => {
  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === "Escape") onClose();
    };
    // Lock body scroll while the modal is open
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleEsc);
    return () => {
      window.removeEventListener("keydown", handleEsc);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  return createPortal(
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.2 }}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={`${project.name} project preview`}
      className="fixed inset-0 z-[9999] bg-black/85 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-6xl max-h-[92vh] flex flex-col bg-tertiary rounded-2xl border border-white/10 shadow-2xl"
      >
        <div className="flex items-center justify-between gap-4 px-5 sm:px-6 py-3 border-b border-white/10">
          <h3 className="text-[18px] sm:text-xl font-bold text-white">{project.name}</h3>
          <button
            onClick={onClose}
            type="button"
            autoFocus
            aria-label="Close project preview"
            className="shrink-0 w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors"
          >
            <img src={close} alt="" aria-hidden="true" className="w-5 h-5" width="20" height="20" />
          </button>
        </div>
        <div className="overflow-y-auto min-h-0 p-4 sm:p-6">
          <ProjectSlideshow
            images={project.gallery}
            index={slide}
            onIndexChange={onSlideChange}
            keyboard
            className="max-w-[92vh] mx-auto"
          />
          <p className="mt-5 text-secondary text-[16px] leading-[26px]">{project.summary}</p>
          <Highlights items={project.highlights} className="mt-4 text-[15px] leading-[24px]" />
          <div className="mt-5">
            <ProjectLinks project={project} />
          </div>
        </div>
      </div>
    </motion.div>,
    document.body
  );
};

const ProjectShowcase = ({ project, active, slide, onSlideChange, onOpen, suspended }) => (
  <article className={`${active ? "project-in grid" : "hidden"} bg-tertiary rounded-2xl border border-white/10 p-4 sm:p-7 lg:grid-cols-[3fr_2fr] gap-5 lg:gap-9 items-start`}>
    <ProjectSlideshow
      images={project.gallery}
      index={slide}
      onIndexChange={onSlideChange}
      onOpen={onOpen}
      suspended={suspended}
    />
    <div>
      <p className="text-teal-400 text-[14px] font-semibold">{project.type}</p>
      <h3 className="mt-2 text-white font-bold text-[26px] sm:text-[34px] leading-tight">{project.name}</h3>
      <p className="mt-4 text-secondary text-[16px] leading-[26px]">{project.summary}</p>
      <Highlights items={project.highlights} className="mt-5 text-[15px] leading-[23px]" />
      <div className="mt-6">
        <Tags tags={project.tags} />
      </div>
      <div className="mt-6">
        <ProjectLinks project={project} />
      </div>
    </div>
  </article>
);

// Small covers of all projects. Phones slide them sideways in two rows.
const ProjectPicker = ({ current, onPick }) => {
  const listRef = useRef(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const list = listRef.current;
    const item = list.children[current];
    list.scrollTo({
      left: item.offsetLeft - (list.clientWidth - item.clientWidth) / 2,
      behavior: reducedMotion ? "auto" : "smooth",
    });
  }, [current, reducedMotion]);

  return (
    <ul
      ref={listRef}
      aria-label="All projects"
      className="no-scrollbar relative -mx-6 px-6 sm:mx-0 sm:px-0 grid grid-rows-2 grid-flow-col auto-cols-[128px] gap-x-3 gap-y-4 overflow-x-auto lg:grid-rows-none lg:grid-flow-row lg:grid-cols-7 lg:gap-x-4 lg:gap-y-5 lg:overflow-visible"
    >
      {projects.map((project, i) => {
        const active = i === current;
        return (
          <li key={project.name}>
            <button
              type="button"
              onClick={() => onPick(i)}
              aria-current={active ? "true" : undefined}
              className="group block w-full text-left rounded-lg"
            >
              <span
                className={`block overflow-hidden rounded-lg border-2 transition ${
                  active ? "border-teal-400 shadow-[0_0_22px_#2dd4bf59]" : "border-white/10 opacity-75 group-hover:opacity-100"
                }`}
              >
                <img
                  src={project.gallery[0].thumb}
                  alt=""
                  className="block w-full aspect-[16/10] object-cover transition-transform duration-500 group-hover:scale-105"
                  loading="lazy"
                  decoding="async"
                  width="240"
                  height="150"
                />
              </span>
              <span
                className={`mt-2 block min-h-[34px] text-[13px] leading-[17px] font-semibold transition-colors ${
                  active ? "text-teal-400" : "text-white"
                }`}
              >
                {project.name}
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
};

const Works = () => {
  const topRef = useRef(null);
  const location = useLocation();
  const [current, setCurrent] = useState(0);
  const [selected, setSelected] = useState(null);
  const [slides, setSlides] = useState({});
  const slideOf = (project) => slides[project.name] ?? 0;
  const setSlideOf = (project) => (slide) => setSlides((all) => ({ ...all, [project.name]: slide }));

  // Links such as #project-wp-leads, from this page or the blog, open that project. A second click
  // on the same link does not change the address, so clicks are watched too.
  useEffect(() => {
    const openLinked = (hash) => {
      const linked = projects.findIndex((project) => `#${projectId(project)}` === hash);
      if (linked >= 0) setCurrent(linked);
    };
    const handleClick = (event) => openLinked(event.target.closest?.("a[href]")?.hash);
    openLinked(location.hash);
    document.addEventListener("click", handleClick);
    return () => document.removeEventListener("click", handleClick);
  }, [location]);

  const previous = (current - 1 + projects.length) % projects.length;
  const next = (current + 1) % projects.length;
  // These buttons are under the project, so the page goes back up to the start of the new one.
  const turnTo = (index) => {
    setCurrent(index);
    topRef.current.scrollIntoView();
  };

  return (
    <>
      <p className={styles.sectionSubText}>My work</p>
      <h2
        className={`${styles.sectionHeadText} animate-text bg-gradient-to-r from-teal-500 via-purple-500 to-orange-500 bg-clip-text text-transparent font-black`}
      >
        Projects.
      </h2>
      <p className="mt-3 text-secondary text-[17px] max-w-3xl leading-[30px]">
        {projects.length} web apps, client websites, mobile apps and devices that I have built. Pick one to see it.
      </p>

      <div className="mt-7 lg:mt-10">
        <ProjectPicker current={current} onPick={setCurrent} />
      </div>

      <div ref={topRef} className="relative mt-5 lg:mt-7 scroll-mt-24">
        {/* Every project keeps its own address, also while another one is shown. */}
        {projects.map((project) => (
          <span key={project.name} id={projectId(project)} aria-hidden="true" className="absolute top-0 scroll-mt-24" />
        ))}
        {projects.map((project, i) => (
          <ProjectShowcase
            key={project.name}
            project={project}
            active={i === current}
            slide={slideOf(project)}
            onSlideChange={setSlideOf(project)}
            onOpen={() => setSelected(project)}
            suspended={selected !== null}
          />
        ))}
      </div>

      <div className="mt-4 flex items-center justify-between gap-4">
        {[
          { index: previous, label: "Previous", arrow: "←" },
          { index: next, label: "Next", arrow: "→" },
        ].map(({ index, label, arrow }) => (
          <button
            key={label}
            type="button"
            onClick={() => turnTo(index)}
            aria-label={`${label} project: ${projects[index].name}`}
            className={`h-11 px-4 inline-flex items-center gap-2.5 rounded-lg bg-white/10 hover:bg-white/20 text-white text-[15px] font-semibold transition-colors ${
              label === "Previous" ? "" : "order-last flex-row-reverse"
            }`}
          >
            <span aria-hidden="true">{arrow}</span>
            <span className="lg:hidden">{label}</span>
            <span className="hidden lg:inline">{projects[index].name}</span>
          </button>
        ))}
        <p className="text-secondary text-[14px]">
          {current + 1} / {projects.length}
        </p>
      </div>

      {selected && (
        <ProjectModal
          project={selected}
          slide={slideOf(selected)}
          onSlideChange={setSlideOf(selected)}
          onClose={() => setSelected(null)}
        />
      )}
    </>
  );
};

export default SectionWrapper(Works, "projects");
