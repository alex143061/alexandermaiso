import React, { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { Tilt } from "react-tilt";
import { motion } from "framer-motion";

import { styles } from "../styles";
import { github, close } from "../assets";
import { SectionWrapper } from "../hoc";
import { projects } from "../constants";
import { fadeIn, textVariant } from "../utils/motion";
import livelink from "../assets/liveLink.webp";

// Important tech words worth highlighting inside project descriptions
const HIGHLIGHT_WORDS = [
  "Google Apps Script",
  "Advanced Custom Fields",
  "Visual Basic .NET",
  "Google Authentication",
  "Google Sheets",
  "MySQL Workbench",
  "Elementor Pro",
  "Tailwind CSS",
  "Wamp Server",
  "Next.js",
  "WordPress",
  "WooCommerce",
  "WPGraphQL",
  "TypeScript",
  "Supabase",
  "YouTube",
  "Laravel",
  "MySQL",
  "Elementor",
  "Flutter",
  "MongoDB",
  "Vercel",
  "React",
  "Arduino",
  "Tutor LMS Pro",
  "Custom Code",
  "QR code",
  "ACF",
  "PHP",
  "API",
  "C++",
  "computer vision",
  "IoT",
  "embedded systems",
  "real-time monitoring",
  "mobile application",
  "Bluehost",
  "custom plugins",
  "SEO best practices",
  "SEO",
  "OiTech Theme",
  "JavaScript",
  "CSS",
  "UI/UX",
  "GUI",
  "GoDaddy",
  "headless",
  "backend CMS",
  "Arduino Uno",
  "Arduino IDE",
  "L298N",
  "IR sensors",
  "RSS feeds",
  "motor control",
];

const escapeRegExp = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const HIGHLIGHT_PATTERN = new RegExp(
  `(${[...HIGHLIGHT_WORDS].sort((a, b) => b.length - a.length).map(escapeRegExp).join("|")})`,
  "gi"
);

const HIGHLIGHT_STYLES = [
  "pink-text-gradient font-semibold",
  "bg-gradient-to-r from-teal-500 via-purple-500 to-orange-500 bg-clip-text text-transparent font-semibold",
];

// Wraps brand keywords with color, alternating between the two styles
const highlightKeywords = (text) => {
  let keywordIndex = 0;
  return String(text || "")
    .split(HIGHLIGHT_PATTERN)
    .map((part, index, parts) => {
    const isKeyword = HIGHLIGHT_WORDS.some(
      (word) => word.toLowerCase() === part.toLowerCase()
    );
    if (!isKeyword) return part;
    // Skip matches glued inside other words (e.g. "CSS" must not light up inside "access")
    const beforeChar = (parts[index - 1] || "").slice(-1);
    const afterChar = (parts[index + 1] || "").charAt(0);
    if (/[\w]/.test(beforeChar) || /[\w]/.test(afterChar)) return part;
    const className = HIGHLIGHT_STYLES[keywordIndex % HIGHLIGHT_STYLES.length];
    keywordIndex += 1;
    return (
      <span key={index} className={className}>
        {part}
      </span>
    );
  });
};

const ImageModal = ({ project, isOpen, onClose }) => {
  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === "Escape") onClose();
    };

    // Lock body scroll when modal opens
    if (isOpen) {
      document.body.style.overflow = "hidden";
    }

    window.addEventListener("keydown", handleEsc);

    return () => {
      window.removeEventListener("keydown", handleEsc);
      // Restore body scroll when modal closes or unmounts
      document.body.style.overflow = "";
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  // Create portal root if it doesn't exist
  let portalRoot = document.getElementById("modal-portal");
  if (!portalRoot) {
    portalRoot = document.createElement("div");
    portalRoot.id = "modal-portal";
    document.body.appendChild(portalRoot);
  }

  return createPortal(
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={`${project.name} project preview`}
      className="fixed inset-0 z-[9999] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 sm:p-8"
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        transition={{ duration: 0.2 }}
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-4xl max-h-[85vh] flex flex-col bg-white/5 backdrop-blur-md rounded-2xl border border-white/10 shadow-2xl"
      >
        <button
          onClick={onClose}
          type="button"
          aria-label="Close project preview"
          className="absolute top-4 right-4 z-10 w-10 h-10 rounded-full bg-black/60 hover:bg-black/80 flex items-center justify-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400"
        >
          <img src={close} alt="" aria-hidden="true" className="w-5 h-5" width="20" height="20" />
        </button>
        <div className="overflow-y-auto min-h-0 p-5 sm:p-6">
        <img
          src={project.image}
          alt={`Screenshot of the ${project.name} project`}
          className="w-full max-h-[55vh] object-contain rounded-xl shadow-xl border border-white/10"
          loading="lazy"
          decoding="async"
        />
        <div className="mt-6 text-left">
          <h3 className="text-2xl font-bold text-white">{project.name}</h3>
          <p className="mt-3 text-gray-300 text-[15px] sm:text-[16px] leading-[26px] sm:leading-[28px]">
            {highlightKeywords(project.description)}
          </p>
        </div>
        </div>

      </motion.div>
    </motion.div>,
    portalRoot
  );
};

const ProjectCard = ({
  index,
  name,
  description,
  tags,
  image,
  source_code_link,
  liveUrl,
  onImageClick,
}) => {
  return (
    <div
      className="cursor-pointer h-full flex flex-col"
      onClick={(e) => {
        const selection = window.getSelection();
        if (selection && selection.toString().length > 0) return;
        onImageClick();
      }}
    >
    <Tilt
      options={{
        max: 45,
        scale: 1,
        speed: 450,
      }}
      className="bg-tertiary p-5 rounded-2xl w-full flex-1 flex flex-col cursor-pointer hover:scale-[1.02] transition-transform active:scale-95"
    >
      <div
        className="relative w-full h-[230px] shrink-0 overflow-hidden rounded-3xl group cursor-pointer"
      >
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onImageClick();
          }}
          aria-label={`Open a larger preview of the ${name} project`}
          className="block w-full h-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-teal-400"
        >
          <img
            src={image}
            alt={`Screenshot of the ${name} project`}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            loading="lazy"
            decoding="async"
            width="600"
            height="230"
          />
        </button>

        {/* An empty link (href="") would reopen this site in a new tab, so each
            button only renders when the project actually has that link. */}
        <div className="absolute inset-0 flex gap-2 justify-end m-3 z-20">
          {source_code_link && (
          <a
            href={source_code_link}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
            aria-label={`View the source code for ${name} (opens in a new tab)`}
            className="black-gradient w-8 h-8 rounded-full flex justify-center items-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400"
          >
            <img
              src={github}
              alt=""
              aria-hidden="true"
              className="w-2/3 h-2/3 object-contain"
              width="21"
              height="21"
            />
          </a>
          )}
          {liveUrl && (
          <a
            href={liveUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
            aria-label={`Visit the live site for ${name} (opens in a new tab)`}
            className="black-gradient w-8 h-8 rounded-full flex justify-center items-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400"
          >
            <img
              src={livelink}
              alt=""
              aria-hidden="true"
              className="w-2/3 h-2/3 object-contain"
              width="21"
              height="21"
            />
          </a>
          )}
        </div>
      </div>

      <div className="mt-5 shrink-0 h-[188px] overflow-hidden">
        <h3 className="text-white font-bold text-[24px] line-clamp-3">{name}</h3>
        <p className="mt-2 text-secondary text-[14px] line-clamp-3 overflow-hidden">
          {highlightKeywords(description)}
        </p>
      </div>

      <div className="mt-auto pt-4 h-[72px] shrink-0 overflow-hidden flex flex-wrap content-start items-start gap-2">
        {tags.map((tag) => (
          <p
            key={`${name}-${tag.name}`}
            className={`text-[14px] ${tag.color}`}
          >
            #{tag.name}
          </p>
        ))}
      </div>
    </Tilt>
    </div>
  );
};

const Works = () => {
  const [selectedProject, setSelectedProject] = useState(null);

  return (
    <>
      <p className={`${styles.sectionSubText} `}>My work</p>
      <h2
        className={`${styles.sectionHeadText} animate-text bg-gradient-to-r from-teal-500 via-purple-500 to-orange-500 bg-clip-text text-transparent font-black`}
      >
        Projects.
      </h2>

      <div className="w-full flex">
        <p
          variants={fadeIn("", "", 1, 1)}
          className="mt-3 text-secondary text-[17px] max-w-3xl leading-[30px]"
        >
          These projects reflect my <span className="pink-text-gradient font-semibold">skills and experience</span>, offering <span className="bg-gradient-to-r from-teal-500 via-purple-500 to-orange-500 bg-clip-text text-transparent font-semibold">real-world examples</span> of my work. Each project is briefly described with links to the code repositories, showcasing my ability to <span className="pink-text-gradient font-semibold">tackle challenges</span>, <span className="bg-gradient-to-r from-teal-500 via-purple-500 to-orange-500 bg-clip-text text-transparent font-semibold">learn new technologies</span>, and manage tasks effectively. I also have several other projects that I haven't included here yet, including my <span className="pink-text-gradient font-semibold">Computer Vision project</span> and a <span className="bg-gradient-to-r from-teal-500 via-purple-500 to-orange-500 bg-clip-text text-transparent font-semibold">mobile app</span>, which was my thesis, but I hope to share them if I have the time.
        </p>
      </div>

      <div className="mt-20 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
        {projects.map((project, index) => (
          <ProjectCard
            key={`project-${index}`}
            index={index}
            {...project}
            onImageClick={() => setSelectedProject(project)}
          />
        ))}
      </div>

      {selectedProject && (
        <ImageModal
          project={selectedProject}
          isOpen={true}
          onClose={() => setSelectedProject(null)}
        />
      )}
    </>
  );
};

export default SectionWrapper(Works, "");
