import React from "react";

import { styles } from "../styles";
import { projects, projectId } from "../constants/projects";
import { SectionWrapper } from "../hoc";
import { alexa } from "../assets";
import PotholeStory from "./PotholeStory";

const EMAIL = "alexandermaiso99@gmail.com";

// The first project of each kind of work gives the picture.
// Names must match the names in constants/projects.js.
const WORK = [
  {
    title: "IoT devices",
    color: "#f472b6",
    text: "I wire the sensors, program the board and send its data online.",
    projects: ["ROADWATCH", "Cat Waste Detection System", "PawLitrax™", "Line Follower Robot"],
  },
  {
    title: "Full-stack apps",
    color: "#a78bfa",
    text: "I build the whole app: the screens, the rules behind them and the database.",
    projects: ["QR Ordering for Restaurants", "WP Leads", "Lex Karaoke"],
  },
  {
    title: "CMS websites",
    color: "#2dd4bf",
    text: "WordPress stores, course platforms and company sites since 2021. When a plugin can't do the job, I write the PHP.",
    projects: ["LearnEduColor", "Headless E-commerce Store", "Impossible Kids Foundation", "EducolorWorld", "Createlabz.io"],
  },
];

const About = () => {
  const liveCount = projects.filter((project) => project.liveUrl).length;

  return (
    <>
      <p className={styles.sectionSubText}>Introduction</p>
      <h2
        className={`${styles.sectionHeadText} animate-text bg-gradient-to-r from-teal-500 via-purple-500 to-orange-500 bg-clip-text text-transparent font-black`}
      >
        Overview.
      </h2>

      <div className="mt-6 sm:mt-8 grid gap-8 lg:grid-cols-[1fr_auto] lg:gap-16 items-center">
        <div>
          <p className="text-white font-black text-[10vw] leading-[1.1] sm:text-[68px] sm:leading-[72px] tracking-tight max-w-[11em]">
            From the sensor to the screen.
          </p>
          <p className="mt-5 sm:mt-6 text-secondary text-[16px] sm:text-[19px] leading-[27px] sm:leading-[32px] max-w-[36em]">
            I'm an IoT engineer, a full-stack developer and a CMS developer. I can build the device, the app and the website, so the whole product works as one. {liveCount} of my projects are live, and you can open them today.
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-4">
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
            Philippines
          </p>
        </div>
      </div>

      <h3 className="mt-16 sm:mt-24 text-white font-bold text-[28px] leading-[36px] sm:text-[36px] sm:leading-[44px]">What I build</h3>
      <ul className="mt-6 sm:mt-8 grid md:grid-cols-3 gap-10 md:gap-6 lg:gap-8">
        {WORK.map((work) => {
          const cover = projects.find((project) => project.name === work.projects[0]);
          return (
            <li key={work.title}>
              <a href={`#${projectId(cover)}`} aria-label={`See ${cover.name}`} className="group block overflow-hidden rounded-xl">
                <img
                  src={cover.gallery[0].src}
                  alt=""
                  className="w-full aspect-[16/10] object-cover transition-transform duration-500 group-hover:scale-105"
                  loading="lazy"
                  decoding="async"
                />
              </a>
              <h4 className="mt-5 font-bold text-[24px] leading-[31px]" style={{ color: work.color }}>
                {work.title}
              </h4>
              <p className="mt-2 text-white-100 text-[16px] leading-[26px]">{work.text}</p>
              <ul className="mt-3">
                {work.projects.map((name) => (
                  <li key={name}>
                    <a
                      href={`#${projectId({ name })}`}
                      className="inline-block py-1.5 text-white text-[15px] font-semibold underline underline-offset-4 hover:no-underline"
                      style={{ textDecorationColor: work.color }}
                    >
                      {name}
                    </a>
                  </li>
                ))}
              </ul>
            </li>
          );
        })}
      </ul>

      <div className="mt-16 sm:mt-24">
        <PotholeStory />
      </div>
    </>
  );
};

export default SectionWrapper(About, "about");
