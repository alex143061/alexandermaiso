import React, { useEffect, useRef, useState } from "react";
import { useInView, useReducedMotion } from "framer-motion";

import { styles } from "../styles";
import { close } from "../assets";
import { SectionWrapper } from "../hoc";
import { certificates } from "../constants/certificates";
import { projects } from "../constants/projects";
import { places } from "../constants/technologies";
import CertificateScan, { foundAt, PARTS } from "./CertificateScan";

const SHOW_S = 8;
// A certificate picked by the visitor stays longer.
const HOLD_S = 16;
const MONTH_MS = 30.44 * 24 * 60 * 60 * 1000;

const days = certificates.map(({ date }) => Date.parse(date));
const months = Math.ceil((Math.max(...days) - Math.min(...days)) / MONTH_MS);

const longDate = (date) =>
  new Date(date).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

const PartName = ({ part, children }) => (
  <p className="text-[14px] leading-[22px] font-semibold" style={{ color: PARTS[part].light }}>
    {children ?? PARTS[part].name}
  </p>
);

const UsedIn = ({ name, how, Icon }) => {
  const { href } = places.find((place) => place.name === name);
  const project = projects.find((item) => item.name === name);
  return (
    <a href={href} className="group flex items-center gap-4">
      {project ? (
        <img
          src={project.gallery[0].thumb}
          alt=""
          className="shrink-0 w-24 h-[60px] object-cover rounded-md border border-white/15 group-hover:border-teal-400 transition-colors"
          loading="lazy"
          decoding="async"
          width="96"
          height="60"
        />
      ) : (
        <span className="shrink-0 w-24 h-[60px] flex items-center justify-center rounded-md border border-white/15 group-hover:border-teal-400 bg-white/5 text-[#ff5a4f] text-[28px] transition-colors">
          <Icon aria-hidden="true" />
        </span>
      )}
      <span>
        <span className="block text-white text-[15px] leading-[21px] font-semibold group-hover:underline underline-offset-4">
          {name}
        </span>
        <span className="block text-secondary text-[14px] leading-[20px]">{how}</span>
      </span>
    </a>
  );
};

const Details = ({ certificate, active, animated }) => {
  const { title, kind, issuer, date, covers, proof, usedIn } = certificate;
  // Every line lights up when the scan reaches that part of the certificate.
  const litWith = (part) => ({
    className: active && animated ? "scan-lit" : "",
    style: { animationDelay: `${foundAt(certificate, part)}s` },
  });

  return (
    <div className={`[grid-area:1/1] ${active ? "" : "invisible"}`}>
      <div {...litWith("course")}>
        <PartName part="course">{kind}</PartName>
        <h3 className="mt-0.5 text-white font-bold text-[25px] leading-[32px] sm:text-[28px] sm:leading-[35px]">{title}</h3>
      </div>
      <div className="mt-4 grid grid-cols-[minmax(0,1fr)_auto] gap-x-6 text-white text-[16px] leading-[24px]">
        <div {...litWith("issuer")}>
          <PartName part="issuer" />
          <p>{issuer}</p>
        </div>
        <div {...litWith("date")}>
          <PartName part="date" />
          <p>{longDate(date)}</p>
        </div>
      </div>
      <p className="mt-4 text-secondary text-[16px] leading-[26px]">{covers}</p>
      <div {...litWith("proof")}>
        {proof ? (
          <a
            href={proof.url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Check the ${title} certificate on ${proof.site} (opens in a new tab)`}
            className="mt-5 inline-flex items-center gap-2 px-5 h-11 rounded-lg bg-teal-400 hover:bg-teal-300 text-primary text-[15px] font-semibold transition-colors"
          >
            Check it on {proof.site} <span aria-hidden="true">↗</span>
          </a>
        ) : (
          <p className="mt-5 min-h-[44px] flex items-center text-white text-[15px]">
            Signed on paper by the program head and the dean.
          </p>
        )}
        <h4 className="mt-7 text-white font-bold text-[17px]">Put to work in</h4>
        <ul className="mt-3 space-y-3.5">
          {usedIn.map((place) => (
            <li key={place.name}>
              <UsedIn {...place} />
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

const Viewer = ({ certificate: { title, picture, proof, parts }, onClose }) => {
  const dialogRef = useRef(null);
  const viewRef = useRef(null);
  const [nameLeft, , nameRight] = parts.find(({ part }) => part === "name").box;
  const nameMiddle = (nameLeft + nameRight) / 200;

  // On a phone the certificate is wider than the screen. It opens with the name in the middle.
  useEffect(() => {
    dialogRef.current.showModal();
    const view = viewRef.current;
    view.scrollLeft = view.scrollWidth * nameMiddle - view.clientWidth / 2;
  }, [nameMiddle]);

  return (
    <dialog
      ref={dialogRef}
      aria-label={`${title} certificate`}
      onClose={onClose}
      onClick={(event) => event.target === event.currentTarget && event.currentTarget.close()}
      className="m-auto p-0 w-[calc(100vw-24px)] max-w-[min(1200px,115vh)] max-h-[94vh] flex flex-col overflow-hidden bg-tertiary rounded-2xl border border-white/10 backdrop:bg-black/85"
    >
      <div className="flex items-center justify-between gap-4 px-5 sm:px-6 py-3">
        <div>
          <h3 className="text-[17px] leading-[23px] sm:text-xl font-bold text-white">{title}</h3>
          <p className="sm:hidden mt-0.5 text-secondary text-[13px]">Slide it to see the rest.</p>
        </div>
        <div className="shrink-0 flex items-center gap-3">
          {proof && (
            <a
              href={proof.url}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden sm:inline-flex items-center gap-2 px-4 h-10 rounded-lg bg-teal-400 hover:bg-teal-300 text-primary text-[14px] font-semibold transition-colors"
            >
              Check it on {proof.site} <span aria-hidden="true">↗</span>
            </a>
          )}
          <button
            type="button"
            onClick={() => dialogRef.current.close()}
            aria-label="Close the larger view"
            className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors"
          >
            <img src={close} alt="" className="w-5 h-5" width="20" height="20" />
          </button>
        </div>
      </div>
      <div ref={viewRef} className="overflow-auto overscroll-contain">
        <img
          src={picture.src}
          alt={`${title} certificate, issued to Alexander Maiso`}
          className="block w-full min-w-[860px] sm:min-w-0"
          width={picture.width}
          height={picture.height}
        />
      </div>
    </dialog>
  );
};

const Feedbacks = () => {
  const stageRef = useRef(null);
  const pickerRef = useRef(null);
  const inView = useInView(stageRef, { amount: 0.5 });
  const animated = !useReducedMotion();
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [picked, setPicked] = useState(false);
  // The visitor is reading or looking closer, so the next certificate has to wait.
  const [busy, setBusy] = useState(false);
  const [open, setOpen] = useState(false);

  const waiting = !playing || !inView || busy || open;

  const next = () => {
    setIndex((index + 1) % certificates.length);
    setPicked(false);
  };
  const pick = (i) => {
    setIndex(i);
    setPicked(true);
  };

  // On small screens the picker slides, so it follows the current certificate.
  useEffect(() => {
    const picker = pickerRef.current;
    const item = picker.children[index];
    picker.scrollTo({
      left: item.offsetLeft - (picker.clientWidth - item.clientWidth) / 2,
      behavior: animated ? "smooth" : "auto",
    });
  }, [index, animated]);

  const whileReading = {
    onPointerEnter: (event) => event.pointerType === "mouse" && setBusy(true),
    onPointerLeave: () => setBusy(false),
    onFocus: (event) => event.target.matches(":focus-visible") && setBusy(true),
    onBlur: () => setBusy(false),
  };

  return (
    <>
      <p className={styles.sectionSubText}>What I have studied</p>
      <h2
        className={`${styles.sectionHeadText} animate-text bg-gradient-to-r from-teal-500 via-purple-500 to-orange-500 bg-clip-text text-transparent font-black`}
      >
        Certifications.
      </h2>
      <p className="mt-3 text-secondary text-[17px] max-w-3xl leading-[30px]">
        {certificates.length} certificates in {months} months. Check each one yourself, and see what I built with it.
      </p>

      <div
        className={`mt-10 grid gap-y-8 lg:gap-y-10 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:gap-x-10 xl:gap-x-16 ${inView ? "" : "model-paused"}`}
      >
        <div {...whileReading}>
          <div ref={stageRef}>
            <CertificateScan index={index} animated={animated} onOpen={() => setOpen(true)} />
          </div>
          <div className="relative z-10 mt-7 flex items-start justify-between gap-6">
            <p className="text-secondary text-[14px] leading-[21px]">
              The scan is an animation, the certificate is real.{" "}
              <span className="hidden lg:inline">Point at it to zoom in.</span>
              <span className="lg:hidden">Tap it to open it.</span>
            </p>
            {animated && (
              <button
                type="button"
                onClick={() => setPlaying((on) => !on)}
                aria-label={playing ? "Pause the certificates" : "Play the certificates"}
                className="shrink-0 px-5 h-10 rounded-lg bg-white/10 hover:bg-white/20 text-white text-[14px] transition-colors"
              >
                {playing ? "Pause" : "Play"}
              </button>
            )}
          </div>
        </div>

        <div className="order-last lg:order-none grid" {...whileReading}>
          {certificates.map((certificate, i) => (
            <Details key={certificate.title} certificate={certificate} active={i === index} animated={animated} />
          ))}
        </div>

        <ul
          ref={pickerRef}
          aria-label="All certificates"
          className="relative lg:col-span-2 flex xl:grid xl:grid-cols-9 gap-3.5 overflow-x-auto xl:overflow-visible pb-2 xl:pb-0"
        >
          {certificates.map(({ title, shortTitle, shortIssuer, picture }, i) => (
            <li key={title} className="shrink-0 w-[128px] xl:w-auto">
              <button
                type="button"
                onClick={() => pick(i)}
                aria-current={i === index ? "true" : undefined}
                className="group block w-full text-left"
              >
                <span
                  className={`relative block overflow-hidden rounded-md border-2 transition ${
                    i === index ? "border-teal-400" : "border-transparent opacity-70 group-hover:opacity-100"
                  }`}
                >
                  <img
                    src={picture.thumb}
                    alt=""
                    className="block w-full h-auto"
                    loading="lazy"
                    decoding="async"
                    width="280"
                    height="206"
                  />
                  {i === index && animated && (
                    <span
                      aria-hidden="true"
                      className="scan-timer"
                      style={{
                        animationDuration: `${picked ? HOLD_S : SHOW_S}s`,
                        animationPlayState: waiting ? "paused" : "running",
                      }}
                      onAnimationEnd={next}
                    />
                  )}
                </span>
                <span className="mt-2.5 block text-white text-[14px] leading-[19px] font-semibold">{shortTitle}</span>
                <span className="mt-0.5 block text-secondary text-[13px] leading-[18px]">{shortIssuer}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>

      {open && <Viewer certificate={certificates[index]} onClose={() => setOpen(false)} />}
    </>
  );
};

export default SectionWrapper(Feedbacks, "certifications");
