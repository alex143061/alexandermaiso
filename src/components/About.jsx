import React, { useEffect, useRef, useState } from "react";
import { useInView, useReducedMotion } from "framer-motion";

import { styles } from "../styles";
import { projects, projectId } from "../constants/projects";
import { SectionWrapper } from "../hoc";
import { alexa, wordpress } from "../assets";
import StackModel, { LAYER_IDS, shotAt } from "./StackModel";

const EMAIL = "alexandermaiso99@gmail.com";

// Top to bottom. Project names must match the names in constants/projects.js.
const LAYERS = [
  {
    id: "interface",
    title: "Interface",
    color: "#2dd4bf",
    text: "What people see and touch. I design screens for a TV, a laptop and a phone, and make them feel like one product.",
    tools: ["React", "Next.js", "TypeScript", "Tailwind CSS", "Elementor Pro"],
    projects: ["Lex Karaoke", "QR Ordering for Restaurants", "LearnEduColor"],
  },
  {
    id: "logic",
    title: "Logic",
    color: "#a78bfa",
    text: "The rules behind the screen: orders, payments, sign-in, shared queues and the APIs that connect them.",
    tools: ["Next.js", "Node.js", "PHP", "Laravel", "WPGraphQL"],
    projects: ["QR Ordering for Restaurants", "Headless E-commerce Store", "WP Leads"],
  },
  {
    id: "data",
    title: "Data",
    color: "#fb923c",
    text: "Where everything is remembered. I shape the database around the job, from campus records to restaurant orders.",
    tools: ["Postgres", "Supabase", "MySQL", "SQLite", "Google Sheets"],
    projects: ["Lex Karaoke", "Pautang Gadget System", "Lost & Found System"],
  },
  {
    id: "network",
    title: "Connection",
    color: "#38bdf8",
    text: "How the device reaches the cloud. At Cloudline Technologies I helped deploy IoT systems that send data from edge devices in real time.",
    tools: ["ESP32", "Edge devices", "Cloud platforms", "Web APIs"],
    projects: ["ROADWATCH", "PawLitrax™", "Createlabz.io"],
  },
  {
    id: "hardware",
    title: "Hardware",
    color: "#f472b6",
    text: "The part you can hold. I wire sensors, motors and boards, and write the code that runs on them. ROADWATCH photographs potholes and records where they are. My cat waste detector uses a YOLO model I trained, running on a Raspberry Pi.",
    tools: ["Arduino", "ESP32-CAM", "Raspberry Pi", "Python", "YOLO", "C++", "GPS", "IR sensors", "L298N"],
    projects: ["ROADWATCH", "Cat Waste Detection System", "PawLitrax™", "Line Follower Robot"],
  },
];

const wordpressProjects = projects.filter((project) => project.tags.includes("WordPress"));

const STAGE_MS = 1300;
const PHOTO_MS = 2300;
const MAX_DUG = 24;
const RESUME_MS = 10000;
const FIRST_SHOT = 1;

const captionFor = (stage, { from, reported }) => {
  if (reported && stage === LAYER_IDS.length - 1) return "You reported a pothole. It is on the map.";
  return [
    from === undefined
      ? "I press the button, and the camera takes a photo."
      : "You broke the road. I take a photo of the hole.",
    "The board sends the photo and its GPS position.",
    "A new row is saved, with a link to the map.",
    "My script stores the photo and puts it on the map.",
    from === undefined ? "A new pin drops on the map." : "Your pothole is now on the map.",
  ][stage];
};

const About = () => {
  const stageRef = useRef(null);
  const seen = useInView(stageRef, { once: true, amount: 0.3 });
  const inView = useInView(stageRef);
  const reducedMotion = useReducedMotion();
  const [playing, setPlaying] = useState(true);
  // The photo being shown, and how far up the layers it has travelled.
  const [{ shot, stage, dug }, setStep] = useState({ shot: FIRST_SHOT, stage: 0, dug: [] });
  const [expanded, setExpanded] = useState("hardware");
  const [picked, setPicked] = useState(null);

  // With reduced motion the model stands still and shows a finished photo.
  const moving = playing && inView && !reducedMotion;
  const shownStage = reducedMotion ? LAYER_IDS.length - 1 : stage;

  useEffect(() => {
    if (!moving || !seen || picked) return undefined;
    const last = stage === LAYER_IDS.length - 1;
    const timer = setTimeout(
      () => setStep((step) => ({ ...step, ...(last ? { shot: shot + 1, stage: 0 } : { stage: stage + 1 }) })),
      stage === 0 ? PHOTO_MS : last ? STAGE_MS + 700 : STAGE_MS
    );
    return () => clearTimeout(timer);
  }, [moving, seen, picked, shot, stage, dug]);

  // A layer picked by the visitor stays in front for a while, then the loop goes on.
  useEffect(() => {
    if (!picked) return undefined;
    const timer = setTimeout(() => setPicked(null), RESUME_MS);
    return () => clearTimeout(timer);
  }, [picked]);

  const select = (id) => {
    setExpanded(id);
    setPicked(id);
  };

  // The visitor makes a pothole: it becomes the next photo, and the loop shows it.
  const addHole = (hole, startStage) => {
    setStep((step) => ({
      shot: step.shot + 1,
      stage: startStage,
      dug: [...step.dug, { ...hole, n: step.shot + 1 }].slice(-MAX_DUG),
    }));
    setPicked(null);
    setPlaying(true);
  };
  const breakRoad = (from) => addHole({ from }, 0);
  const reportOnMap = (x, y) => addHole({ x, y, reported: true }, LAYER_IDS.length - 1);

  const front = picked ? LAYER_IDS.indexOf(picked) : shownStage;
  const frontLayer = LAYERS.find((layer) => layer.id === LAYER_IDS[front]);

  const liveCount = projects.filter((project) => project.liveUrl).length;

  return (
    <>
      <p className={styles.sectionSubText}>Introduction</p>
      <h2
        className={`${styles.sectionHeadText} animate-text bg-gradient-to-r from-teal-500 via-purple-500 to-orange-500 bg-clip-text text-transparent font-black`}
      >
        Overview.
      </h2>

      <div className="mt-6 sm:mt-8 grid gap-7 sm:gap-10 lg:grid-cols-[1fr_auto] lg:gap-16 items-end">
        <div>
          <p className="text-white font-black text-[10vw] leading-[1.1] sm:text-[68px] sm:leading-[72px] tracking-tight max-w-[11em]">
            From the sensor to the screen.
          </p>
          <p className="mt-5 sm:mt-6 text-secondary text-[16px] sm:text-[19px] leading-[27px] sm:leading-[32px] max-w-[36em]">
            I'm an IoT engineer, a full-stack developer and a <strong className="text-white font-semibold">CMS developer</strong>. I wire the device, connect it, store its data, write the logic and design the screen, so the whole product works as one. {liveCount} of my projects are live, and you can open them today.
          </p>
        </div>
        <div className="flex items-center gap-5 lg:flex-col lg:items-start lg:w-[230px]">
          <img
            src={alexa}
            alt="Portrait of Alexander Maiso, IoT Engineer, Full-Stack and CMS Developer"
            className="w-[112px] sm:w-[150px] lg:w-[230px] aspect-square object-cover object-top rounded-2xl shrink-0"
            loading="lazy"
            decoding="async"
            width="230"
            height="230"
          />
          <p className="text-secondary text-[15px] leading-[23px]">
            <span className="block text-white font-bold text-[19px] leading-[26px]">Alexander Maiso</span>
            IoT engineer, full-stack and CMS developer, Philippines
          </p>
        </div>
      </div>

      <div className="mt-14 sm:mt-20">
        <div className="grid grid-cols-[auto_1fr] items-center gap-x-4 sm:gap-x-7">
          <img
            src={wordpress}
            alt=""
            className="sm:row-span-2 w-14 h-14 sm:w-[88px] sm:h-[88px] shrink-0 rounded-full bg-white"
            loading="lazy"
            decoding="async"
            width="88"
            height="88"
          />
          <>
            <h3 className="sm:self-end text-white font-bold text-[24px] leading-[30px] sm:text-[34px] sm:leading-[42px]">
              CMS developer since 2021
            </h3>
            <p className="col-span-2 sm:col-span-1 sm:self-start mt-3 sm:mt-2 text-secondary text-[16px] sm:text-[17px] leading-[26px] sm:leading-[27px] max-w-[42em]">
              I build online stores, course platforms and company websites in WordPress, with WooCommerce, Elementor Pro and Tutor LMS. When a plugin can't do the job, I write the PHP myself. These {wordpressProjects.length} are live:
            </p>
          </>
        </div>
        <ul className="mt-7 -mx-6 px-6 sm:mx-0 sm:px-0 flex lg:grid lg:grid-cols-5 gap-4 overflow-x-auto lg:overflow-visible snap-x scroll-px-6 sm:scroll-px-0 pb-3">
          {wordpressProjects.map((project) => (
            <li key={project.name} className="w-[220px] sm:w-[270px] lg:w-auto shrink-0 snap-start">
              <a href={`#${projectId(project)}`} className="group block">
                <span className="block overflow-hidden rounded-lg">
                  <img
                    src={project.gallery[0].src}
                    alt=""
                    className="w-full aspect-[16/10] object-cover transition-transform duration-500 group-hover:scale-105"
                    loading="lazy"
                    decoding="async"
                  />
                </span>
                <span className="mt-2.5 block text-white text-[15px] leading-[22px] font-semibold group-hover:underline underline-offset-4">
                  {project.name}
                </span>
              </a>
            </li>
          ))}
        </ul>
      </div>

      <div ref={stageRef} className="mt-4 sm:mt-10 grid lg:grid-cols-[5fr_7fr] gap-4 lg:gap-8 items-center">
        <div className="lg:order-2 min-w-0 -mx-6 sm:mx-0 overflow-hidden sm:overflow-visible">
          <StackModel
            shot={shot}
            dug={dug}
            stage={shownStage}
            focus={front}
            open={seen}
            moving={moving}
            onSelect={select}
            onRoad={breakRoad}
            onMap={reportOnMap}
          />
          <div className="relative z-10 px-6 sm:px-0 max-w-[480px] mx-auto">
            <div aria-hidden="true" className="min-h-[84px] sm:min-h-[58px]">
              <p className="font-bold text-[20px] leading-[28px] transition-colors duration-300" style={{ color: frontLayer.color }}>
                {frontLayer.title}
              </p>
              <p className="text-white text-[17px] leading-[28px]">{captionFor(front, shotAt(shot, dug))}</p>
            </div>
            <div className="mt-3 flex items-center gap-3">
              <button
                type="button"
                onClick={() => breakRoad(360)}
                className="px-5 h-11 rounded-lg bg-amber-400 hover:bg-amber-300 text-primary text-[15px] font-semibold transition-colors"
              >
                Break the road
              </button>
              {!reducedMotion && (
                <button
                  type="button"
                  onClick={() => setPlaying((on) => !on)}
                  aria-label={playing ? "Pause the animation" : "Play the animation"}
                  className="px-5 h-11 rounded-lg bg-white/10 hover:bg-white/20 text-white text-[15px] transition-colors"
                >
                  {playing ? "Pause" : "Play"}
                </button>
              )}
            </div>
            <p className="mt-3 text-secondary text-[14px] leading-[21px]">
              <span className="sr-only">
                Animation: a photo of a pothole travels from the board, through the network, database and code, to a map of potholes.{" "}
              </span>
              Click the road or the map to make a pothole. This is a simulation of ROADWATCH, my IoT device for reporting potholes.{" "}
              <a
                href={`#${projectId({ name: "ROADWATCH" })}`}
                className="inline-block text-white font-semibold underline underline-offset-4 decoration-amber-400 hover:no-underline"
              >
                See the real device
              </a>
            </p>
          </div>
        </div>

        <div className="lg:min-h-[620px]">
          {LAYERS.map((layer) => {
            const open = layer.id === expanded;
            const inFront = layer.id === frontLayer.id;
            return (
              <div key={layer.id} className="border-b border-white/15">
                <h3>
                  <button
                    type="button"
                    onClick={() => select(layer.id)}
                    aria-expanded={open}
                    aria-controls={`layer-${layer.id}`}
                    className="w-full py-3.5 flex items-center gap-4 text-left text-[22px] sm:text-[26px] font-bold transition-colors duration-300"
                    style={{ color: inFront ? layer.color : "#ffffff" }}
                  >
                    <span
                      aria-hidden="true"
                      className="w-7 h-4 shrink-0 rounded-[3px] -skew-x-[24deg] border-2 transition-colors"
                      style={{ borderColor: layer.color, background: inFront ? layer.color : "transparent" }}
                    />
                    {layer.title}
                  </button>
                </h3>
                <div
                  id={`layer-${layer.id}`}
                  className="grid transition-[grid-template-rows,visibility] duration-500"
                  style={{ gridTemplateRows: open ? "1fr" : "0fr", visibility: open ? "visible" : "hidden" }}
                >
                  <div className="overflow-hidden">
                    <p className="text-white-100 text-[16px] leading-[26px] max-w-[30em]">{layer.text}</p>
                    <p className="mt-3 text-secondary text-[15px] leading-[24px]">{layer.tools.join(", ")}</p>
                    <ul className="mt-3 pb-5 flex flex-wrap gap-x-5 gap-y-1">
                      {layer.projects.map((name) => (
                        <li key={name}>
                          <a
                            href={`#${projectId({ name })}`}
                            className="inline-block py-1 text-white text-[15px] font-semibold underline underline-offset-4 hover:no-underline"
                            style={{ textDecorationColor: layer.color }}
                          >
                            {name}
                          </a>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            );
          })}
          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
            <a
              href="#projects"
              className="inline-flex items-center px-6 h-12 rounded-lg bg-teal-400 hover:bg-teal-300 text-primary text-[16px] font-semibold transition-colors"
            >
              See my projects
            </a>
            <a
              href={`mailto:${EMAIL}`}
              className="text-white text-[16px] font-semibold underline underline-offset-4 decoration-teal-400 hover:text-teal-400 transition-colors"
            >
              {EMAIL}
            </a>
          </div>
        </div>
      </div>
    </>
  );
};

export default SectionWrapper(About, "about");
