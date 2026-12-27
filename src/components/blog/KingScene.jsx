import React, { useRef } from "react";

import { INK, Stage, clamp, ease, mix, smooth, spring, useStage } from "./Stage";

const BONE = "#f0fffb";
const PALE = "#a7f3e4";
const MIDDLE = "#17b3a0";
const DEEP = "#0f6f68";
const DARK = "#0a4c48";

const GROUND = 428;
const WAIT = 3; // seconds until he comes back
const RISE = 0.95;
const WIN = 3;

const bounce = (t) => {
  if (t < 0.36) return 7.6 * t * t;
  if (t < 0.73) return 7.6 * (t - 0.545) ** 2 + 0.75;
  if (t < 0.91) return 7.6 * (t - 0.82) ** 2 + 0.94;
  return 7.6 * (t - 0.955) ** 2 + 0.985;
};

// Where every part of the king ends up when he falls: moved by x and y, turned by r around its
// own middle. The parts fall one after the other.
const PARTS = {
  cape: { middle: [0, 0], x: 0, y: 0, r: 0, flat: 0.13, delay: 0.12 },
  legLeft: { middle: [-34, -62], x: -58, y: 48, r: -82, delay: 0.1 },
  legRight: { middle: [34, -62], x: 52, y: 47, r: 80, delay: 0.16 },
  torso: { middle: [0, -190], x: 6, y: 156, r: 9, delay: 0.08 },
  armLeft: { middle: [-72, -200], x: -58, y: 184, r: -52, delay: 0 },
  armRight: { middle: [72, -200], x: 66, y: 186, r: 60, delay: 0.04 },
  shoulderLeft: { middle: [-92, -246], x: -42, y: 226, r: -34, delay: 0.02 },
  shoulderRight: { middle: [92, -246], x: 46, y: 224, r: 42, delay: 0.06 },
  sword: { middle: [0, 0], x: -92, y: -2, r: 83, delay: 0.2 },
  skull: { middle: [0, -288], x: -62, y: 226, r: -24, delay: 0.05 },
  crown: { middle: [0, -345], x: 118, y: 324, r: 58, delay: 0 },
};

const mirror = "scale(-1 1)";

const Leg = () => (
  <g stroke={INK} strokeWidth="4" strokeLinejoin="round">
    <path d="M22 -132L44 -132L42 -74H28Z" fill={BONE} />
    <path d="M20 -78C24 -94 48 -94 52 -78L48 -62H24Z" fill={DEEP} />
    <path d="M24 -62H48L52 -14L70 -6V2H20L24 -14Z" fill={DEEP} />
    <path d="M30 -52L36 -20" stroke={PALE} fill="none" />
  </g>
);

const Arm = () => (
  <g fill="none" strokeLinecap="round" strokeLinejoin="round">
    <path d="M100 -236L108 -192L18 -190" stroke={INK} strokeWidth="24" />
    <path d="M100 -236L107 -196" stroke={BONE} strokeWidth="14" />
    <path d="M86 -191.5L42 -190.5" stroke={DEEP} strokeWidth="20" />
    <path d="M84 -197H46" stroke={PALE} strokeWidth="3" />
    <circle cx="108" cy="-192" r="11" fill={BONE} stroke={INK} strokeWidth="4" />
    <path d="M4 -206H24Q32 -206 32 -198V-184Q32 -176 24 -176H4Z" fill={BONE} stroke={INK} strokeWidth="4" />
    <path d="M6 -198H20M6 -191H20M6 -184H20" stroke={INK} strokeWidth="3" />
  </g>
);

const Shoulder = () => (
  <g stroke={INK} strokeWidth="4" strokeLinejoin="round">
    <path d="M70 -272L78 -314L92 -272ZM96 -270L124 -304L118 -258ZM118 -252L156 -270L128 -232Z" fill={BONE} />
    <path d="M44 -258C62 -288 132 -280 132 -218C112 -230 74 -232 52 -222Z" fill={INK} />
    <path d="M58 -254C76 -270 108 -266 120 -240" stroke={PALE} fill="none" strokeLinecap="round" />
    <circle cx="76" cy="-243" r="4" fill={PALE} stroke="none" />
    <circle cx="98" cy="-242" r="4" fill={PALE} stroke="none" />
  </g>
);

const Rib = ({ y, reach }) => (
  <path d={`M4 ${y}C${reach * 0.5} ${y - 12} ${reach} ${y - 8} ${reach} ${y + 6}C${reach} ${y + 14} ${reach * 0.8} ${y + 18} ${reach * 0.62} ${y + 18}`} />
);

const Torso = ({ parts }) => (
  <g strokeLinejoin="round">
    <path d="M-60 -256H60L52 -170L34 -128H-34L-52 -170Z" fill={INK} />
    <circle ref={(node) => { parts.soul = node; }} cy="-206" r="20" fill="#2dd4bf" />
    <g fill="none" stroke={BONE} strokeWidth="9" strokeLinecap="round">
      {[[-238, 48], [-219, 50], [-200, 45], [-182, 36]].map(([y, reach]) => (
        <React.Fragment key={y}>
          <Rib y={y} reach={reach} />
          <g transform={mirror}><Rib y={y} reach={reach} /></g>
        </React.Fragment>
      ))}
    </g>
    <path d="M-7 -252H7V-176L0 -168L-7 -176Z" fill={BONE} stroke={INK} strokeWidth="3" />
    <path d="M-7 -164H7V-154H-7ZM-7 -150H7V-140H-7Z" fill={BONE} />
    <path d="M-46 -140H46L38 -112H-38Z" fill={DEEP} stroke={INK} strokeWidth="4" />
    <path d="M-28 -112H28L22 -34L0 -14L-22 -34Z" fill="#2dd4bf" stroke={INK} strokeWidth="4" />
    <path d="M-17 -100H17M-15 -40L0 -26L15 -40" fill="none" stroke={BONE} strokeWidth="3" />
  </g>
);

const Skull = ({ parts }) => (
  <g strokeLinejoin="round">
    <path ref={(node) => { parts.jaw = node; }} d="M-22 -258H22L16 -238H-16Z" fill={BONE} stroke={INK} strokeWidth="4" />
    <path d="M-40 -300C-42 -346 42 -346 40 -300C40 -286 34 -282 31 -274L25 -252H-25L-31 -274C-34 -282 -40 -286 -40 -300Z" fill={BONE} stroke={INK} strokeWidth="4" />
    <path d="M-31 -304L-6 -293L-9 -277C-18 -272 -34 -282 -31 -304ZM31 -304L6 -293L9 -277C18 -272 34 -282 31 -304Z" fill={INK} />
    <circle ref={(node) => { parts.eyeLeft = node; }} cx="-17" cy="-287" r="5" fill="#2dd4bf" />
    <circle ref={(node) => { parts.eyeRight = node; }} cx="17" cy="-287" r="5" fill="#2dd4bf" />
    <path d="M0 -280L-6 -268H6Z" fill={INK} />
    <path d="M-16 -262V-252M-8 -262V-252M0 -262V-252M8 -262V-252M16 -262V-252" stroke={INK} strokeWidth="3" />
  </g>
);

const Crown = () => (
  <g>
    <path
      d="M-44 -316L-60 -368L-34 -346L-27 -390L-10 -354L0 -408L10 -354L27 -390L34 -346L60 -368L44 -316C20 -304 -20 -304 -44 -316Z"
      fill={INK}
      stroke={INK}
      strokeWidth="6"
      strokeLinejoin="round"
    />
    <path d="M-40 -324C-18 -314 18 -314 40 -324" fill="none" stroke={PALE} strokeWidth="4" strokeLinecap="round" />
    <path d="M0 -352L8 -339L0 -326L-8 -339Z" fill="#2dd4bf" stroke={BONE} strokeWidth="2" />
    <circle cx="-28" cy="-337" r="4.5" fill={BONE} />
    <circle cx="28" cy="-337" r="4.5" fill={BONE} />
  </g>
);

const Sword = () => (
  <g stroke={INK} strokeWidth="4" strokeLinejoin="round">
    <path d="M-20 -152H20L18 -92L22 -84L17 -72L15 -30L0 4L-15 -30L-17 -72L-22 -84L-18 -92Z" fill={BONE} />
    <path d="M0 -146V-28" stroke="#2dd4bf" strokeWidth="6" strokeLinecap="round" />
    <path d="M-7 -216H7V-160H-7Z" fill={INK} />
    <path d="M0 -146L-22 -152L-60 -140L-50 -158L-70 -174L-22 -168L0 -174L22 -168L70 -174L50 -158L60 -140L22 -152Z" fill={DEEP} />
    <circle cy="-160" r="8" fill={BONE} />
    <circle cy="-222" r="11" fill={BONE} />
  </g>
);

// The two enemies. They never learn.
const Hunter = ({ staff }) => (
  <g strokeLinejoin="round">
    <ellipse cy="1" rx="30" ry="6" fill={INK} opacity="0.3" />
    <path d="M-25 0C-30 -42 -22 -74 2 -88C24 -74 30 -42 24 0Z" fill={DEEP} stroke={INK} strokeWidth="4" />
    <path d="M-6 -60C-8 -78 24 -80 22 -58C20 -44 -4 -44 -6 -60Z" fill={INK} />
    <circle cx="5" cy="-61" r="3" fill="#ffffff" />
    <circle cx="15" cy="-61" r="3" fill="#ffffff" />
    {staff ? (
      <>
        <path d="M31 2V-92" stroke={INK} strokeWidth="5" strokeLinecap="round" />
        <circle cx="31" cy="-99" r="9" fill="#ffffff" stroke={INK} strokeWidth="4" />
      </>
    ) : (
      <>
        <path d="M27 -84C50 -66 50 -26 27 -8" fill="none" stroke={INK} strokeWidth="5" strokeLinecap="round" />
        <path d="M27 -84L20 -46L27 -8" fill="none" stroke="#ffffff" strokeWidth="2" />
      </>
    )}
  </g>
);

const Warrior = ({ legs }) => (
  <g stroke={BONE} strokeWidth="5" strokeLinecap="round" fill="none">
    <path ref={(node) => { legs[0] = node; }} d="M0 -30L-3 -14L2 0" />
    <path ref={(node) => { legs[1] = node; }} d="M0 -30L5 -15L2 0" />
    <path d="M0 -30V-56M-11 -52H11M-10 -44H10M-8 -37H8" />
    <path d="M9 -51L22 -44L30 -58" />
    <path d="M27 -52L44 -88" stroke="#ffffff" strokeWidth="6" />
    <path d="M20 -62L36 -54" stroke={INK} strokeWidth="4" />
    <circle cy="-69" r="12" fill={BONE} stroke={INK} strokeWidth="3" />
    <circle cx="1" cy="-70" r="2.5" fill={INK} stroke={INK} strokeWidth="1.5" />
    <circle cx="8" cy="-70" r="2.5" fill={INK} stroke={INK} strokeWidth="1.5" />
  </g>
);

const Ruin = () => (
  <g fill={MIDDLE}>
    <path d="M-40 0V-190L-30 -204L-18 -192L-6 -210L4 -196L10 -198V0Z" />
    <path d="M-48 0H18V-18H-48ZM-46 -172H16V-160H-46Z" />
    <path d="M34 0V-96L44 -110L56 -98L66 -104V0Z" />
  </g>
);

const enemyAt = (width) => Math.min(width / 2 - 52, 292);
// Small drawings need room for the button, so everything moves up a little.
const liftAt = (width) => (width > 640 ? 0 : -30);
const sizeAt = (width) => (width > 640 ? 0.93 : 0.87);

const KingScene = ({ playing, action }) => {
  const parts = useRef({ king: {}, enemies: [], shots: [], numbers: [], cuts: [], warriors: [], legs: [[], [], [], []], embers: [] }).current;
  const world = useRef({
    mode: "fight",
    at: 0,
    time: 0,
    life: 1,
    shown: 1,
    shake: 0,
    next: 0,
    enemies: [{ side: -1, from: 0, out: 0 }, { side: 1, from: 0, out: 0 }],
    shots: [{ age: 0.2 }, { age: -0.6 }],
    numbers: [0, 1, 2, 3, 4].map(() => ({ age: 9, x: 0, y: 0 })),
    cuts: [0, 1].map(() => ({ age: 9, x: 0, y: 0, turn: 0 })),
  }).current;

  const go = (mode) => Object.assign(world, { mode, at: 0 });

  const hurt = (amount, x, y) => {
    if (world.mode !== "fight") return;
    world.life = Math.max(0, world.life - amount);
    world.shake = 1;
    const number = world.numbers[world.next % world.numbers.length];
    Object.assign(number, { age: 0, x, y, text: `-${Math.round(amount * 2400 + (world.next % 7) * 3)}` });
    world.next += 1;
    if (world.life <= 0) go("dead");
  };

  const step = (dt) => {
    world.time += dt;
    world.at += dt;
    world.shake = smooth(world.shake, 0, 8, dt);
    [...world.numbers, ...world.cuts].forEach((item) => { item.age += dt; });

    if (world.mode === "fight") {
      world.shots.forEach((shot, i) => {
        shot.age += dt;
        if (shot.age > 0.42) {
          shot.age = -0.72 - ((world.next * 0.37) % 0.4);
          hurt(0.075, i ? 34 : -34, GROUND - 236 + ((world.next * 29) % 60));
        }
      });
    } else if (world.mode === "dead" && world.at > WAIT) {
      go("rise");
    } else if (world.mode === "rise" && world.at > RISE) {
      go("win");
    } else if (world.mode === "win" && world.at > WIN) {
      go("fight");
      world.shots.forEach((shot, i) => { shot.age = -1.1 - i * 0.5; });
    }
    if (world.mode === "rise") world.life = clamp(world.at / 0.7);
    world.shown = smooth(world.shown, world.life, 10, dt);
  };

  const draw = () => {
    const { width } = stage;
    const { mode, at, time } = world;
    const place = (node, x, y, more = "") => node.setAttribute("transform", `translate(${x.toFixed(2)} ${y.toFixed(2)})${more}`);

    // The king: standing, falling apart, or coming back together.
    const breath = Math.sin(time * 2.4);
    const shake = Math.sin(time * 70) * world.shake * 6;
    place(parts.stand, shake, GROUND, ` scale(${sizeAt(width)})`);
    Object.entries(PARTS).forEach(([name, part]) => {
      const [middleX, middleY] = part.middle;
      let down = 0;
      let fall = 0;
      if (mode === "dead") {
        const t = clamp((at - part.delay) / 0.75);
        down = bounce(t);
        fall = 1 - (1 - t) ** 2;
      } else if (mode === "rise") {
        const t = clamp((at - part.delay * 0.7) / 0.72);
        down = 1 - spring(t);
        fall = 1 - ease(t);
      }
      const lift = ["cape", "legLeft", "legRight", "sword"].includes(name) ? 0 : breath * (name === "crown" || name === "skull" ? 2.6 : 1.8);
      const node = parts.king[name];
      const flat = part.flat ? mix(1, part.flat, clamp(down)) : 1;
      node.setAttribute(
        "transform",
        `translate(${(part.x * fall + middleX).toFixed(2)} ${(part.y * down + middleY + lift * (1 - fall)).toFixed(2)}) rotate(${(part.r * fall).toFixed(2)}) scale(${(2 - flat) ** 0.2} ${flat}) translate(${-middleX} ${-middleY})`
      );
    });
    const alive = mode === "dead" ? clamp(1 - at * 3) : mode === "rise" ? ease(clamp(at / 0.8)) : 1;
    const roar = mode === "rise" || (mode === "win" && at < 0.9) ? Math.sin(clamp((mode === "rise" ? at : at + RISE) / 1.7) * Math.PI) : 0;
    parts.jaw.setAttribute("transform", `translate(0 ${(roar * 11 + (mode === "fight" ? breath : 0)).toFixed(2)})`);
    const glow = alive * (4.6 + Math.sin(time * 5) * 0.7 + roar * 2.5);
    parts.eyeLeft.setAttribute("r", glow.toFixed(2));
    parts.eyeRight.setAttribute("r", glow.toFixed(2));
    parts.soul.setAttribute("r", (alive * (19 + breath * 3 + roar * 5)).toFixed(2));

    // Behind him: the moon goes out when he falls, and comes back with him.
    const moon = mode === "dead" ? mix(178, 96, ease(clamp(at / 0.8))) : mode === "rise" ? mix(96, 178, spring(clamp(at / 0.9))) : 178 + breath * 2;
    parts.moon.setAttribute("r", moon.toFixed(1));
    parts.rays.setAttribute("opacity", (mode === "rise" ? clamp(at / 0.3) : mode === "win" ? clamp(1 - at / 1.2) : 0).toFixed(3));
    parts.rays.setAttribute("transform", `translate(0 216) rotate(${(time * 24).toFixed(1)}) scale(${mode === "rise" ? mix(0.5, 1, ease(clamp(at / 0.8))) : 1})`);
    const left = Math.max(1, Math.ceil(WAIT - at));
    const beat = (at % 1) / 1;
    parts.count.textContent = mode === "dead" && at > 0.02 ? left : "";
    parts.count.setAttribute("transform", `translate(0 292) scale(${(1.18 - 0.18 * spring(clamp(beat * 2))).toFixed(3)})`);

    // Life at the top. When he is down, the name of the skill takes its place.
    parts.life.setAttribute("width", (236 * world.shown).toFixed(1));
    parts.bar.setAttribute("opacity", mode === "dead" ? 0 : 1);
    parts.skill.setAttribute("opacity", mode === "dead" && at > 0.5 ? 1 : 0);

    // The wave that slows everybody around him.
    const wave = mode === "win" ? at / 0.9 : mode === "rise" ? (at - RISE * 0.72) / 0.9 : -1;
    const spread = clamp(mode === "win" ? wave + (RISE * 0.28) / 0.9 : wave);
    parts.wave.setAttribute("rx", (spread * (width / 2 + 120)).toFixed(1));
    parts.wave.setAttribute("ry", (spread * 62).toFixed(1));
    parts.wave.setAttribute("opacity", wave < 0 || spread >= 1 ? 0 : (1 - spread * spread).toFixed(3));

    const home = enemyAt(width);
    world.enemies.forEach(({ side }, i) => {
      let x = home;
      let y = 0;
      let turn = 0;
      let show = 1;
      if (mode === "dead") y = -Math.abs(Math.sin(time * 9 + i)) * 20 * clamp(at - 0.7);
      if (mode === "win") {
        const hit = clamp((at - 1.15 - i * 0.12) / 0.8);
        x += hit * 190;
        y = -Math.sin(hit * Math.PI * 0.9) * 130 + hit * 40;
        turn = hit * 420;
        show = hit < 1 ? 1 : 0;
        if (!hit) x += Math.sin(time * 34) * 2;
      }
      if (mode === "fight") {
        // New ones walk in from the side.
        const come = ease(clamp((at - i * 0.25) / 1));
        x += (1 - come) * 170;
        y = -Math.abs(Math.sin(at * 11)) * 8 * (come < 1 ? 1 : 0);
        turn = clamp(world.shots[i].age / 0.12) * -4;
      }
      place(parts.enemies[i], side * x, GROUND + 14 + y, ` scale(${-side} 1) rotate(${-turn.toFixed(1)} 0 -44)`);
      parts.enemies[i].setAttribute("opacity", show);

      const shot = world.shots[i];
      const fly = clamp(shot.age / 0.42);
      const node = parts.shots[i];
      node.setAttribute("opacity", mode === "fight" && shot.age > 0 ? 1 : 0);
      const from = side * (home - 34);
      const lineX = mix(from, side * 30, fly);
      const lineY = mix(GROUND - 38, GROUND - 200, fly) - Math.sin(fly * Math.PI) * 26;
      node.setAttribute("d", `M${lineX} ${lineY}l${side * 34} ${22 - fly * 16}`);
    });

    // His skeletons come out of the ground and run at the enemies.
    parts.warriors.forEach((node, i) => {
      const side = i % 2 ? 1 : -1;
      const start = side * (78 + (i > 1 ? 58 : 0));
      const t = mode === "rise" ? at - RISE : mode === "win" ? at : -9;
      const up = spring(clamp((t + 0.3 - i * 0.07) / 0.6)) * (1 - ease(clamp((t - 2.3) / 0.5)));
      const run = ease(clamp((t - 0.45) / 0.85));
      const x = mix(start, side * (home - 26 - (i > 1 ? 0 : 38)), run);
      const moving = run > 0 && run < 1;
      place(node, x, GROUND + 22 + (1 - up) * 96 - (moving ? Math.abs(Math.sin(time * 16 + i)) * 7 : 0), ` scale(${side * 1.05} 1.05) rotate(${moving ? 9 : 0})`);
      node.setAttribute("opacity", up > 0.02 ? 1 : 0);
      const swing = moving ? Math.sin(time * 16 + i) * 26 : 0;
      parts.legs[i][0].setAttribute("transform", `rotate(${swing.toFixed(1)} 0 -30)`);
      parts.legs[i][1].setAttribute("transform", `rotate(${(-swing).toFixed(1)} 0 -30)`);
    });

    world.numbers.forEach(({ age, x, y, text }, i) => {
      const node = parts.numbers[i];
      node.setAttribute("opacity", age < 0.9 ? clamp((0.9 - age) / 0.3) : 0);
      if (age > 0.9) return;
      if (node.textContent !== text) node.textContent = text;
      place(node, x + (i % 2 ? 14 : -14) * age, y - 20 - age * 62, ` scale(${mix(1.5, 1, clamp(age / 0.16))})`);
    });
    world.cuts.forEach(({ age, x, y, turn }, i) => {
      const t = clamp(age / 0.28);
      parts.cuts[i].setAttribute("opacity", age < 0.28 ? 1 - t * t : 0);
      place(parts.cuts[i], x, y, ` rotate(${turn}) scale(${mix(0.4, 1.25, ease(t))} ${1 - t * 0.7})`);
    });
    parts.embers.forEach((node, i) => {
      const t = (time * (0.12 + (i % 3) * 0.05) + i * 0.137) % 1;
      place(node, ((i * 97) % 360) - 180 + Math.sin(time + i * 2) * 14, GROUND - t * 380);
      node.setAttribute("opacity", (Math.sin(t * Math.PI) * 0.9).toFixed(2));
    });
  };

  const stage = useStage({ playing, step, draw, warmUp: 3.2 });
  const { width } = stage;
  const edge = width / 2 + 20;

  const hit = ({ x, y }) => {
    const cut = world.cuts.reduce((oldest, other) => (other.age > oldest.age ? other : oldest));
    Object.assign(cut, { age: 0, x, y, turn: (world.next % 2 ? 38 : -38) + ((world.next * 13) % 20) });
    hurt(0.25, x, y);
    stage.answer(world.mode === "dead" ? WAIT + RISE + 0.6 : 0.2);
  };

  return (
    <Stage
      stage={stage}
      action={action}
      onAction={() => hit({ x: ((world.next * 31) % 60) - 30, y: GROUND - 200 - ((world.next * 17) % 60) })}
      onPress={({ x, y }) => hit({ x, y: y - liftAt(width) })}
      label="A skeleton king with a crown and a big sword. Two enemies attack him. When his life runs out he falls apart, and three seconds later he comes back with his skeleton warriors."
    >
      <g transform={`translate(0 ${liftAt(width)})`}>
        <circle ref={(node) => { parts.moon = node; }} cy="216" r="178" fill={PALE} />
        <g ref={(node) => { parts.rays = node; }} opacity="0">
          {Array.from({ length: 14 }, (_, i) => (
            <path key={i} transform={`rotate(${(i * 360) / 14})`} d="M-26 -196L0 -600L26 -196Z" fill="#ffffff" opacity="0.5" />
          ))}
        </g>
        {[-1, 1].map((side) => (
          <g key={side} transform={`translate(${side * (width / 2 - 64)} ${GROUND + 2}) scale(${side} 1)`}><Ruin /></g>
        ))}
        <path d={`M${-edge} ${GROUND - 6}Q${-edge / 2} ${GROUND - 26} 0 ${GROUND - 8}T${edge} ${GROUND - 12}V560H${-edge}Z`} fill={DEEP} />
        <ellipse cy={GROUND + 6} rx="176" ry="17" fill={INK} opacity="0.35" />
        <ellipse ref={(node) => { parts.wave = node; }} cy={GROUND + 10} fill="none" stroke="#ffffff" strokeWidth="14" opacity="0" />
        <text ref={(node) => { parts.count = node; }} textAnchor="middle" fontSize="210" fontWeight="900" fill={INK} />

        <g ref={(node) => { parts.stand = node; }}>
          <g ref={(node) => { parts.king.cape = node; }}>
            <path
              d="M-66 -266C-122 -246 -130 -120 -150 -4L-120 -18L-100 4L-74 -14L-50 5L-24 -12L0 6L24 -12L50 5L74 -14L100 4L120 -18L150 -4C130 -120 122 -246 66 -266Z"
              fill={INK}
            />
            <path d="M-96 -190C-104 -130 -108 -70 -118 -30M96 -190C104 -130 108 -70 118 -30M-76 -150C-80 -100 -80 -60 -86 -26M76 -150C80 -100 80 -60 86 -26" fill="none" stroke={DEEP} strokeWidth="5" strokeLinecap="round" />
          </g>
          <g ref={(node) => { parts.king.legLeft = node; }}><g transform={mirror}><Leg /></g></g>
          <g ref={(node) => { parts.king.legRight = node; }}><Leg /></g>
          <g ref={(node) => { parts.king.torso = node; }}><Torso parts={parts} /></g>
          <g ref={(node) => { parts.king.skull = node; }}><Skull parts={parts} /></g>
          <g ref={(node) => { parts.king.crown = node; }}><Crown /></g>
          <g ref={(node) => { parts.king.sword = node; }}><Sword /></g>
          <g ref={(node) => { parts.king.armLeft = node; }}><g transform={mirror}><Arm /></g></g>
          <g ref={(node) => { parts.king.armRight = node; }}><Arm /></g>
          <g ref={(node) => { parts.king.shoulderLeft = node; }}><g transform={mirror}><Shoulder /></g></g>
          <g ref={(node) => { parts.king.shoulderRight = node; }}><Shoulder /></g>
        </g>

        {[0, 1].map((i) => <g key={i} ref={(node) => { parts.enemies[i] = node; }}><Hunter staff={i === 1} /></g>)}
        {[0, 1].map((i) => <path key={i} ref={(node) => { parts.shots[i] = node; }} stroke="#ffffff" strokeWidth="7" strokeLinecap="round" opacity="0" />)}
        {[0, 1, 2, 3].map((i) => <g key={i} ref={(node) => { parts.warriors[i] = node; }} opacity="0"><Warrior legs={parts.legs[i]} /></g>)}
        <path d={`M${-edge} ${GROUND + 32}Q${-edge / 2} ${GROUND + 22} 0 ${GROUND + 30}T${edge} ${GROUND + 26}V560H${-edge}Z`} fill={DARK} />
        {Array.from({ length: 9 }, (_, i) => <path key={i} ref={(node) => { parts.embers[i] = node; }} d="M0 -5L4 0L0 5L-4 0Z" fill="#ffffff" />)}
      </g>

      <g ref={(node) => { parts.bar = node; }} transform="translate(-122 0)">
        <rect y="12" width="244" height="24" rx="5" fill={INK} />
        <rect ref={(node) => { parts.life = node; }} x="4" y="16" width="236" height="16" rx="2" fill="#ffffff" />
        <path d={Array.from({ length: 7 }, (_, i) => `M${4 + ((i + 1) * 236) / 8} 16V${i % 2 ? 32 : 24}`).join("")} stroke={INK} strokeWidth="2.5" />
      </g>
      <text ref={(node) => { parts.skill = node; }} y="36" textAnchor="middle" fontSize="28" fontWeight="800" fill={INK} opacity="0">Reincarnation</text>

      <g transform={`translate(0 ${liftAt(width)})`}>
        {world.cuts.map((_, i) => <path key={i} ref={(node) => { parts.cuts[i] = node; }} d="M-120 0Q0 -17 120 0Q0 17 -120 0Z" fill="#ffffff" stroke={INK} strokeWidth="3" opacity="0" />)}
        {world.numbers.map((_, i) => (
          <text key={i} ref={(node) => { parts.numbers[i] = node; }} textAnchor="middle" fontSize="30" fontWeight="800" fill="#ffffff" stroke={INK} strokeWidth="6" paintOrder="stroke" opacity="0" />
        ))}
      </g>
    </Stage>
  );
};

export default KingScene;
