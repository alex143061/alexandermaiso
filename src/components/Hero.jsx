import React, { Suspense, lazy, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";

import { styles } from "../styles";
import robotPhoto from "../assets/line-follower-photo.webp";
import { projectId } from "../constants/projects";
import { textVariant, fadeIn } from "../utils/motion";

import { Cursor, useTypewriter } from "react-simple-typewriter";

import CanvasBoundary from "./canvas/CanvasBoundary";

import {
  BsTwitter,
  BsGithub,
  BsDiscord,
  BsInstagram,
  BsLinkedin,
  BsFacebook,
} from "react-icons/bs";

// three.js is heavy - load the hero canvas as a separate chunk.
const LineFollower = lazy(() => import("./canvas/LineFollower"));

const SOCIALS = [
  { Icon: BsLinkedin, label: "LinkedIn profile (opens in a new tab)", url: "https://www.linkedin.com/in/alexander-maiso/", hover: "hover:text-[#0e76a8]" },
  { Icon: BsGithub, label: "GitHub profile (opens in a new tab)", url: "https://github.com/alex143061", hover: "hover:text-[#c9d1d9]" },
  { Icon: BsTwitter, label: "X (Twitter) profile (opens in a new tab)", url: "https://x.com/IamAlex84766006", hover: "hover:text-[#1DA1F2]" },
  { Icon: BsDiscord, label: "Discord server (opens in a new tab)", url: "https://discord.com/channels/@dffs221", hover: "hover:text-[#5865F2]" },
  { Icon: BsInstagram, label: "Instagram profile (opens in a new tab)", url: "https://www.instagram.com/iamaleaxs", hover: "hover:text-[#E1306C]" },
  { Icon: BsFacebook, label: "Facebook profile (opens in a new tab)", url: "https://www.facebook.com/alexander.beltran.713950", hover: "hover:text-[#1877F2]" },
];

const Hero = () => {
  const [playing, setPlaying] = useState(true);
  const reducedMotion = useReducedMotion();
  const [text, count] = useTypewriter({
    words: [
     "<CreativeThinker />",
      "IoTEnthusiast & Innovator",
      "ML Explorer",
      "ProblemSolverByNature",
      "CodeCraftsman",
      "TinkeringWithTech",
      "ArduinoToAI",
      "FromPrototypeToProduction",
      "AlwaysLearning",
      "EngineeringImagination",
      
    ],
    loop: true,
    delaySpeed: 1000,
  });

  return (
    <section className="relative w-full h-screen supports-[height:100svh]:h-[100svh] mx-auto z-50">
      <div
        className={`${styles.paddingX} absolute inset-0 top-[92px] sm:top-[120px] max-w-7xl mx-auto flex flex-row items-start gap-5 z-[60] pointer-events-none`}
      >
        <div className="flex flex-col justify-center items-center mt-5">
          <div className="w-5 h-5 rounded-full animate-text bg-gradient-to-r from-teal-500 via-purple-500 to-orange-500"></div>
          <div className="w-1 sm:h-80 h-40 animate-text bg-gradient-to-r from-teal-500 via-purple-500 to-orange-500"></div>
        </div>

        <div>
          <motion.h1
            variants={textVariant()}
            initial="hidden"
            animate="show"
            className={`${styles.heroHeadText} text-white`}
          >
            Hi, I'm{" "}
            <span className="animate-text bg-gradient-to-r from-teal-500 via-purple-500 to-orange-500 bg-clip-text text-transparent font-black">
              Alex <span className="hidden sm:inline"></span>
            </span>
          </motion.h1>

          <motion.p
            variants={fadeIn("up", "spring", 0.4, 1)}
            initial="hidden"
            animate="show"
            className={`${styles.heroSubText} mt-2 sm:-mb-10 text-white-100 max-w-lg`}
          >
            {text}
            <Cursor cursorColor="#915eff" />
          </motion.p>
        </div>
      </div>
      <CanvasBoundary>
        <Suspense fallback={null}>
          <div className="hero-canvas-overlay absolute inset-0 z-50">
            <LineFollower playing={playing} />
          </div>
        </Suspense>
      </CanvasBoundary>

      {/* The 3D robot is a copy of a real one, so the photo of the real one is next to it. */}
      <div
        className={`${styles.paddingX} absolute inset-x-0 bottom-6 sm:bottom-10 [@media(max-height:480px)]:bottom-3 max-w-7xl mx-auto z-[60] pointer-events-none`}
      >
        <div className="flex items-center gap-4 w-[calc(100%-84px)] sm:w-[400px]">
          <a
            href={`#${projectId({ name: "Line Follower Robot" })}`}
            aria-label="See the real line follower robot in Projects"
            className="shrink-0 pointer-events-auto rounded-lg"
          >
            <img
              src={robotPhoto}
              alt="My real line follower robot on a black line"
              className="w-[84px] sm:w-[112px] h-auto rounded-lg border border-white/20 hover:border-teal-400 transition-colors"
              width="112"
              height="84"
            />
          </a>
          <div className="text-[14px] leading-[20px] sm:text-[15px] sm:leading-[23px] text-secondary">
            <p>
              <span className="text-white font-semibold">I built this robot.</span>{" "}
              <span className="[@media(hover:none)]:hidden">Move your mouse to lead its 3D copy.</span>
              <span className="hidden [@media(hover:none)]:inline">Tap the floor to lead its 3D copy.</span>
            </p>
            {!reducedMotion && (
              <button
                type="button"
                onClick={() => setPlaying((on) => !on)}
                aria-label={playing ? "Pause the robot" : "Start the robot"}
                className="mt-1 pointer-events-auto text-white underline underline-offset-4 decoration-white/40 hover:decoration-white"
              >
                {playing ? "Pause" : "Play"}
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="absolute bottom-36 lg:bottom-10 [@media(max-height:480px)]:hidden [@media(max-width:359px)]:hidden w-full flex justify-center items-center z-[60] pointer-events-none">
        <a
          href="#about"
          aria-label="Scroll down to the About section"
          className="pointer-events-auto rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400"
        >
          <div className="w-[35px] h-[64px] rounded-3xl border-4 border-secondary flex justify-center items-start p-2">
            <motion.div
              animate={reducedMotion ? undefined : { y: [0, 24, 0] }}
              transition={{
                duration: 1.5,
                repeat: Infinity,
                repeatType: "loop",
              }}
              className="w-3 h-3 rounded-full bg-secondary mb-1"
            />
          </div>
        </a>
      </div>

      {/* Phones show the icons in a row under the name, so they never cover the robot. */}
      <div className="absolute z-[60] left-[52px] top-[calc(152px+22vw)] flex gap-0.5 -ml-2 sm:ml-0 sm:left-auto sm:right-5 sm:top-1/2 sm:-translate-y-1/2 sm:flex-col sm:items-center sm:gap-5 md:mt-10 md:gap-12 [@media(max-height:480px)]:sm:!gap-2 [@media(max-height:480px)]:!mt-0">
        {SOCIALS.map(({ Icon, label, url, hover }) => (
          <a
            key={url}
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={label}
            className="p-2 sm:p-0 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400"
          >
            <Icon
              aria-hidden="true"
              className={`icon w-6 h-6 sm:w-[30px] sm:h-[30px] transition-all duration-200 ease-out hover:-translate-y-0.5 hover:scale-110 ${hover}`}
            />
          </a>
        ))}
      </div>
    </section>
  );
};

export default Hero;
