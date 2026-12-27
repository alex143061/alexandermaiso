import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

import { secondsFor, timeInWords } from "../../utils/password";
import { INK, Stage, clamp, ease, mix, smooth, spring, useStage } from "./Stage";

const PALE = "#ede9fe";
const LIGHT = "#cfc3ff";
const MIDDLE = "#8f6ff0";
const DEEP = "#5b34c4";

const GROUND = 424;
const YEAR = 3.15e7;

const EXAMPLES = ["123456", "mango river lamp violin kite moss", "Summer2025!", "k7#Qm2xT"];
const GUESSES = ["qwerty", "admin", "letmein", "dragon", "iloveyou", "111111", "monkey", "abc123", "pokemon"];

// The password on the lock, in one or two lines.
const linesOf = (text) => {
  if (text.length <= 13) return [text];
  const cut = text.lastIndexOf(" ", Math.ceil(text.length / 2) + 2);
  const at = cut > 2 ? cut : Math.ceil(text.length / 2);
  return [text.slice(0, at), text.slice(at).trim()];
};

const Bot = ({ parts }) => (
  <g strokeLinecap="round" strokeLinejoin="round">
    <path ref={(node) => { parts.legs = node; }} stroke={INK} strokeWidth="5" fill="none" />
    <path d="M0 -46V-58" stroke={INK} strokeWidth="4" />
    <circle cy="-61" r="5" fill={PALE} stroke={INK} strokeWidth="3" />
    <rect x="-22" y="-46" width="44" height="34" rx="9" fill="#ffffff" stroke={INK} strokeWidth="4" />
    <rect x="-15" y="-38" width="30" height="15" rx="6" fill={INK} />
    <path ref={(node) => { parts.eyes = node; }} stroke={LIGHT} strokeWidth="5" fill="none" />
    <path ref={(node) => { parts.arms = node; }} stroke={INK} strokeWidth="5" fill="none" />
    <g ref={(node) => { parts.guess = node; }} opacity="0">
      <path d="M-46 -106H46Q54 -106 54 -98V-82Q54 -74 46 -74H8L0 -66L-8 -74H-46Q-54 -74 -54 -82V-98Q-54 -106 -46 -106Z" fill="#ffffff" stroke={INK} strokeWidth="4" />
      <text ref={(node) => { parts.word = node; }} y="-83" textAnchor="middle" fontSize="19" fontWeight="700" fill={INK} />
    </g>
    <text ref={(node) => { parts.sleep = node; }} x="22" y="-52" fontSize="24" fontWeight="800" fill={INK} opacity="0">z</text>
  </g>
);

const Key = () => (
  <path d="M-34 0A17 17 0 1 1 -2 6H34V20H24V6H14V16H4V6H-2A17 17 0 0 1 -34 0ZM-22 0A5 5 0 1 0 -12 0A5 5 0 1 0 -22 0Z" fillRule="evenodd" fill={MIDDLE} />
);

// Small drawings need room for the button, so everything moves up a little.
const liftAt = (width) => (width > 640 ? 0 : -28);
const sizeAt = (width) => (width > 640 ? 0.88 : 0.8);

const botPlaces = (width) => {
  const home = Math.min(width / 2 - 34, 330);
  const gap = Math.min(66, (home - 158) / 2 + 24);
  return [-1, 1].flatMap((side) => [0, 1, 2].map((i) => ({ side, x: home - i * gap })));
};

const LockScene = ({ playing, controls }) => {
  const [index, setIndex] = useState(0);
  const [typed, setTyped] = useState("");
  const [phone, setPhone] = useState(false);
  const parts = useRef({ bots: Array.from({ length: 6 }, () => ({})), keys: [], bits: [] }).current;
  const world = useRef({
    time: 0,
    at: 0,
    open: 0,
    phone: 0,
    shake: 0,
    code: "482 913",
    bots: Array.from({ length: 6 }, (_, i) => ({ wait: i * 0.21, run: -1, word: i, hop: i })),
  }).current;

  const password = typed || EXAMPLES[index];
  const seconds = secondsFor(password);
  const weak = seconds < YEAR;
  // The story is told in a few seconds, also when the real thing takes days.
  const crack = seconds < 1 ? 1.9 : weak ? 3.4 : 4.4;
  latest(world, { weak, crack, typed, phoneOn: phone });

  // A new password closes the lock, and everybody starts again.
  useEffect(() => {
    world.at = 0;
    stage.answer(crack + 1.4);
  }, [password]);
  useEffect(() => stage.answer(1.2), [phone]);

  const step = (dt) => {
    world.time += dt;
    world.at += dt;
    const busy = world.at < world.crack;
    const cracked = world.weak && !busy;
    world.open = smooth(world.open, cracked && !world.phoneOn ? 1 : 0, 9, dt);
    world.phone = smooth(world.phone, world.phoneOn ? 1 : 0, 8, dt);
    world.shake = smooth(world.shake, 0, 9, dt);
    if (Math.floor(world.time / 6) !== world.turn) {
      world.turn = Math.floor(world.time / 6);
      const code = String(((world.turn + 3) * 482913) % 1000000).padStart(6, "0");
      world.code = `${code.slice(0, 3)} ${code.slice(3)}`;
    }

    world.bots.forEach((bot, i) => {
      if (bot.run >= 0) {
        const before = bot.run;
        bot.run += dt / 0.95;
        if (before < 0.42 && bot.run >= 0.42) world.shake = 1;
        if (bot.run >= 1) Object.assign(bot, { run: -1, wait: 0.25 + ((i * 0.37 + world.time) % 0.6), word: bot.word + 1 });
      } else if (busy && world.at > 0.5) {
        bot.wait -= dt;
        // Only one bot on each side runs at a time, so that its guess can be read.
        const side = i < 3 ? [0, 1, 2] : [3, 4, 5];
        if (bot.wait < 0 && side.every((other) => world.bots[other].run < 0)) bot.run = 0;
      }
    });

    if (!world.typed && world.at > world.crack + 3.4) {
      world.at = 0;
      setIndex((now) => (now + 1) % EXAMPLES.length);
    }
  };

  const draw = () => {
    const { width } = stage;
    const { time, at, open, bots } = world;
    const place = (node, x, y, more = "") => node.setAttribute("transform", `translate(${x.toFixed(2)} ${y.toFixed(2)})${more}`);
    const busy = at < world.crack;
    const cracked = world.weak && !busy;
    const tired = !world.weak && !busy ? ease(clamp((at - world.crack) / 0.8)) : 0;
    const aside = world.phone * Math.min(46, width * 0.07);

    parts.keys.forEach((node, i) => place(node, ((((i * 0.283 + 0.06) * width + time * (5 + i)) % (width + 90)) + width + 90) % (width + 90) - width / 2 - 45, 74 + ((i * 97) % 240), ` rotate(${(-28 + i * 23 + Math.sin(time * 0.6 + i) * 9).toFixed(1)}) scale(${0.8 + (i % 3) * 0.25})`));

    // The lock: it shakes when a bot runs into it, and pops open when the guess is right.
    const jolt = Math.sin(time * 62) * world.shake * 4;
    const pop = open > 0.02 && open < 0.95 ? Math.sin(open * Math.PI) * 10 : 0;
    place(parts.lock, jolt - aside, GROUND - pop, ` scale(${sizeAt(width)})`);
    place(parts.shackle, 0, -open * 34, ` rotate(${(open * -13).toFixed(2)} -62 -190)`);
    // It looks at the nearest bot. When it is safe, its eyes get sleepy. When it is open, they get big.
    const runner = bots.findIndex(({ run }) => run >= 0);
    const look = runner < 0 ? Math.sin(time * 0.9) : runner < 3 ? -1 : 1;
    world.look = smooth(world.look ?? 0, look, 10, 1 / 60);
    const blink = Math.sin(time * 1.3) > 0.985 ? 0.1 : 1;
    const lid = mix(1, 0.45, tired) * blink;
    parts.eyes.forEach((eye, i) => {
      eye.setAttribute("ry", (17 * lid + open * 3).toFixed(1));
      parts.pupils[i].setAttribute("cx", ((i ? 34 : -34) + world.look * 6).toFixed(1));
      parts.pupils[i].setAttribute("cy", (-156 + open * 2).toFixed(1));
      parts.pupils[i].setAttribute("r", Math.max(0, Math.min(8, 15 * lid) - open * 3).toFixed(1));
    });
    const typing = clamp(at / 0.45);
    parts.lines.forEach((node) => {
      if (!node) return;
      const text = node.dataset.text;
      const shown = text.slice(0, Math.ceil(text.length * typing));
      if (node.textContent !== shown) node.textContent = shown;
    });

    // The phone with the second code.
    parts.phone.setAttribute("opacity", world.phone > 0.02 ? 1 : 0);
    place(parts.phone, 176 * sizeAt(width) - aside, GROUND + (1 - ease(clamp(world.phone))) * 180, ` rotate(${(cracked && world.phoneOn ? Math.sin(time * 9) * 3 : 0).toFixed(2)})`);
    if (parts.code.textContent !== world.code) parts.code.textContent = world.code;

    // The bots: guess, jump for joy, or fall asleep.
    const places = botPlaces(width);
    bots.forEach((bot, i) => {
      const { side, x: home } = places[i];
      const piece = parts.bots[i];
      const run = clamp(bot.run);
      const there = run < 0.42 ? ease(run / 0.42) : 1 - ease((run - 0.42) / 0.58);
      const wall = 168 * sizeAt(width) + aside * (side < 0 ? 1 : world.phone > 0.5 ? 1.1 : -1);
      const joy = cracked && open > 0.4;
      const x = side * mix(home, wall, bot.run >= 0 ? there : 0);
      const leap = bot.run >= 0 ? Math.sin(clamp((run - 0.12) / 0.62) * Math.PI) * 26 : joy ? Math.abs(Math.sin(time * 7 + i * 1.3)) * 30 : Math.abs(Math.sin(time * 4 + i)) * (busy ? 3 : 0);
      const lean = bot.run >= 0 ? (run < 0.42 ? 12 : -16) : tired * (i % 2 ? 14 : -9);
      place(piece.body, x, GROUND + 12 - leap + tired * 9, ` rotate(${(lean * -side).toFixed(1)})`);
      const walk = bot.run >= 0 ? Math.sin(run * 40) * 8 : 0;
      piece.legs.setAttribute("d", tired > 0.5 ? "M-10 -13L-18 -8M10 -13L18 -8" : `M-9 -13L${-9 + walk} 0M9 -13L${9 - walk} 0`);
      piece.arms.setAttribute("d", joy ? "M-22 -32L-34 -48M22 -32L34 -48" : `M-22 -28L-31 ${-20 - tired * -4}M22 -28L31 ${-20 - tired * -4}`);
      piece.eyes.setAttribute("d", tired > 0.5 ? "M-9 -30H-4M4 -30H9" : joy ? "M-10 -28L-6.5 -33L-3 -28M3 -28L6.5 -33L10 -28" : `M${-6 - side * 2} -31V-30M${6 - side * 2} -31V-30`);
      const show = bot.run >= 0 && busy ? clamp(run * 9) * clamp((0.9 - run) * 6) : 0;
      piece.guess.setAttribute("opacity", show.toFixed(2));
      piece.guess.setAttribute("transform", `rotate(${(lean * side).toFixed(1)})`);
      const word = GUESSES[(bot.word * 4 + i) % GUESSES.length];
      if (piece.word.textContent !== word) piece.word.textContent = word;
      const nap = (time * 0.5 + i * 0.29) % 1;
      piece.sleep.setAttribute("opacity", (tired > 0.9 ? Math.sin(nap * Math.PI) : 0).toFixed(2));
      piece.sleep.setAttribute("transform", `translate(${nap * 12} ${-nap * 26})`);
    });

    // The answer at the top.
    const told = busy ? 0 : spring(clamp((at - world.crack) / 0.5));
    parts.answer.setAttribute("transform", `translate(0 58) scale(${(0.6 + told * 0.4).toFixed(3)})`);
    parts.answer.setAttribute("opacity", busy ? 0 : 1);
    parts.asking.setAttribute("opacity", busy && at > 0.4 ? 1 : 0);
    parts.bits.forEach((node, i) => {
      const t = cracked ? clamp((at - world.crack - 0.1) / 1.3) : 1;
      node.setAttribute("opacity", t < 1 && open > 0.1 ? 1 - t : 0);
      const angle = -Math.PI / 2 + (i - 5.5) * 0.24;
      place(node, Math.cos(angle) * t * 210 - aside, GROUND - 170 + Math.sin(angle) * t * 170 + t * t * 130, ` rotate(${t * 500 + i * 40})`);
    });
  };

  parts.eyes ??= [];
  parts.pupils ??= [];
  parts.lines = [];

  const stage = useStage({ playing, step, draw, warmUp: 1.3 });
  const { width } = stage;
  const edge = width / 2 + 20;
  const lines = linesOf(password.length > 40 ? `${password.slice(0, 39)}…` : password);
  const size = Math.min(30, 232 / Math.max(...lines.map((line) => line.length)) / 0.62);

  const next = () => {
    setTyped("");
    setIndex((now) => (typed ? now : (now + 1) % EXAMPLES.length));
    world.at = 0;
  };

  return (
    <>
      <Stage
        stage={stage}
        action="Next password"
        onAction={next}
        onPress={next}
        label={`A big padlock with a password on it, and small robots that guess. ${password}: ${timeInWords(seconds)} to crack.`}
      >
        {[0, 1, 2, 3, 4, 5].map((i) => <g key={i} ref={(node) => { parts.keys[i] = node; }}><Key /></g>)}
        <g transform={`translate(0 ${liftAt(width)})`}>
          <circle cy="296" r="182" fill={LIGHT} />
          <path d={`M${-edge} ${GROUND - 4}Q0 ${GROUND - 30} ${edge} ${GROUND - 4}V560H${-edge}Z`} fill={DEEP} />

          <g ref={(node) => { parts.phone = node; }} opacity="0">
            <rect x="-46" y="-150" width="92" height="156" rx="14" fill={INK} stroke={PALE} strokeWidth="4" />
            <rect x="-37" y="-136" width="74" height="124" rx="5" fill="#ffffff" />
            <text y="-98" textAnchor="middle" fontSize="18" fontWeight="600" fill={INK}>Code</text>
            <text ref={(node) => { parts.code = node; }} y="-68" textAnchor="middle" fontSize="18" fontWeight="800" fill={DEEP} />
            <rect x="-24" y="-46" width="48" height="16" rx="8" fill={LIGHT} />
          </g>

          <g ref={(node) => { parts.lock = node; }}>
            <g ref={(node) => { parts.shackle = node; }}>
              <path d="M-62 -178V-240A62 62 0 0 1 62 -240V-178" fill="none" stroke={INK} strokeWidth="34" />
              <path d="M-68 -182V-240A68 68 0 0 1 -20 -304" fill="none" stroke={MIDDLE} strokeWidth="6" strokeLinecap="round" />
            </g>
            <rect x="-138" y="-200" width="276" height="206" rx="34" fill={INK} />
            <path d="M-126 -146V-164A24 24 0 0 1 -102 -188H-58" fill="none" stroke={MIDDLE} strokeWidth="6" strokeLinecap="round" />
            {[-34, 34].map((x, i) => (
              <g key={x}>
                <ellipse ref={(node) => { parts.eyes[i] = node; }} cx={x} cy="-158" rx="17" ry="17" fill="#ffffff" />
                <circle ref={(node) => { parts.pupils[i] = node; }} cx={x} cy="-156" r="8" fill={INK} />
              </g>
            ))}
            <rect x="-120" y="-122" width="240" height="74" rx="10" fill={PALE} />
            {lines.map((line, i) => (
              <text
                key={i}
                ref={(node) => { if (node) parts.lines[i] = node; }}
                data-text={line}
                y={-85 + size * 0.36 + (i - (lines.length - 1) / 2) * 30}
                textAnchor="middle"
                fontSize={size}
                fontWeight="700"
                fill={INK}
              />
            ))}
            <path d="M0 -36A9 9 0 0 1 5 -19L8 -8H-8L-5 -19A9 9 0 0 1 0 -36Z" fill={PALE} />
          </g>

          {parts.bots.map((bot, i) => <g key={i} ref={(node) => { bot.body = node; }}><Bot parts={bot} /></g>)}
          {Array.from({ length: 12 }, (_, i) => <rect key={i} ref={(node) => { parts.bits[i] = node; }} x="-6" y="-6" width="12" height="12" rx="2" fill={i % 2 ? "#ffffff" : INK} opacity="0" />)}
        </g>

        <g textAnchor="middle" fill={INK}>
          <text ref={(node) => { parts.asking = node; }} y="60" fontSize="28" fontWeight="800" opacity="0">10 billion guesses a second</text>
          <g ref={(node) => { parts.answer = node; }} opacity="0">
            <text fontSize={width > 640 ? 46 : 38} fontWeight="900">
              {phone && weak ? "Still locked" : seconds < 1 ? "Cracked at once" : weak ? `Cracked in ${timeInWords(seconds)}` : timeInWords(seconds)}
            </text>
            <text y="28" fontSize="20" fontWeight="600">{phone && weak ? "They need your phone too" : "at 10 billion guesses a second"}</text>
          </g>
        </g>
      </Stage>
      {controls &&
        createPortal(
          <div className="flex flex-col sm:flex-row sm:items-end gap-x-8 gap-y-4">
            <label className="block w-full sm:w-[380px]">
              <span className="block text-white text-[15px] leading-[24px] font-semibold">Try your own, but not one you really use</span>
              <input
                type="text"
                value={typed}
                onChange={(event) => setTyped(event.target.value.slice(0, 60))}
                autoComplete="off"
                autoCapitalize="off"
                autoCorrect="off"
                spellCheck={false}
                placeholder="Type a password"
                className="mt-2 w-full h-12 px-4 rounded-lg bg-tertiary border border-white/20 text-white text-[16px] placeholder:text-secondary outline-none focus:border-teal-400"
              />
            </label>
            <label className="flex items-center gap-3 h-12 text-white text-[15px] leading-[24px] cursor-pointer">
              <input type="checkbox" checked={phone} onChange={(event) => setPhone(event.target.checked)} className="w-5 h-5 accent-teal-400" />
              Also ask for a code from the phone
            </label>
          </div>,
          controls
        )}
    </>
  );
};

// Hands the newest values to the simulation without starting it again.
const latest = (world, values) => Object.assign(world, values);

export default LockScene;
