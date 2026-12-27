import React, { useRef } from "react";

import { INK, Stage, clamp, ease, mix, smooth, spring, useStage } from "./Stage";

const PALE = "#ffe7cf";
const LIGHT = "#ffc48a";
const OURS = "#e9761b";
const THEIRS = "#a9430b";
const DARK = "#7a2d05";

// The board is a square that stands on its corner. u goes from our base (-1) to theirs (1), and
// v goes along the river, from the back (-1) to the front (1).
const MIDDLE = 286;
const DEPTH = 158;
const spanAt = (width) => Math.min(width / 2 - 46, 330 + Math.max(0, width - 800) * 0.25);

// Same rules for both teams: only the number of heroes in a fight decides it.
const SPEED = 0.34;
const REACH = 0.2;
const DAMAGE = 0.34;
const BACK = 4; // seconds until a fallen hero is back

const LANES = [
  [[-0.84, 0], [-0.08, -0.76], [0.08, -0.76], [0.84, 0]],
  [[-0.84, 0], [0.84, 0]],
  [[-0.84, 0], [-0.08, 0.76], [0.08, 0.76], [0.84, 0]],
];
const TOWERS = [[0.42, -0.42], [0.36, 0], [0.42, 0.42]];

// Where our heroes like to be alone, and where theirs wait.
const SPOTS = [[-0.12, -0.7], [-0.4, -0.22], [-0.1, 0], [-0.36, 0.26], [-0.14, 0.68]];
const POSTS = [[0.24, -0.56], [0.28, -0.1], [0.16, 0.05], [0.3, 0.14], [0.26, 0.54]];
// How a group stands, in units of the drawing. Ours stand left of a place, theirs right of it.
const GROUP = [[-22, -20], [-50, -4], [-18, 10], [-74, -22], [-58, 24]];
const HUNT = [[0, 0], [30, -16], [38, 8], [-32, 8], [0, 0]];

const laneDistance = (u, v) =>
  Math.min(
    ...LANES.flatMap((lane) =>
      lane.slice(1).map(([bu, bv], i) => {
        const [au, av] = lane[i];
        const t = clamp(((u - au) * (bu - au) + (v - av) * (bv - av)) / ((bu - au) ** 2 + (bv - av) ** 2));
        return Math.hypot(u - au - (bu - au) * t, v - av - (bv - av) * t);
      })
    )
  );

// Trees grow everywhere except on the lanes, in the river and at the bases.
const TREES = Array.from({ length: 300 }, (_, i) => [((i * 0.754877) % 1) * 2 - 1, ((i * 0.569841) % 1) * 2 - 1])
  .filter(([u, v]) => Math.abs(u) + Math.abs(v) < 0.9 && laneDistance(u, v) > 0.115 && Math.abs(u) > 0.12 && Math.abs(u) < 0.7)
  .slice(0, 40);

const Hat = ({ kind }) =>
  [
    <path key="crown" d="M-9 -47L-11 -60L-5 -54L0 -62L5 -54L11 -60L9 -47Z" />,
    <path key="wizard" d="M-14 -47Q0 -42 14 -47L8 -50L2 -70L-7 -50Z" />,
    <path key="horns" d="M-8 -48C-20 -50 -18 -62 -13 -64C-13 -57 -8 -56 -4 -56H4C8 -56 13 -57 13 -64C18 -62 20 -50 8 -48Z" />,
    <path key="hood" d="M-11 -34C-14 -54 -6 -60 4 -62C2 -58 13 -52 11 -34L6 -44H-6Z" />,
    <path key="plume" d="M-9 -45C-10 -56 10 -56 9 -45ZM0 -52C-4 -66 -16 -66 -18 -58C-12 -60 -8 -54 0 -52Z" />,
  ][kind];

const Hero = ({ ours, kind }) => (
  <g fill={ours ? "#ffffff" : INK} stroke={ours ? INK : PALE} strokeWidth="3" strokeLinejoin="round">
    <ellipse cy="1" rx="19" ry="8" fill={INK} stroke="none" opacity="0.35" />
    <path d="M-15 -3C-15 -12 -7 -14 -5 -32H5C7 -14 15 -12 15 -3C15 4 -15 4 -15 -3Z" />
    <circle cy="-40" r="10" />
    <Hat kind={kind} />
  </g>
);

const Tower = ({ ours }) => (
  <g fill={ours ? "#ffffff" : INK} stroke={ours ? INK : PALE} strokeWidth="3" strokeLinejoin="round">
    <path d="M-16 0C-16 6 16 6 16 0L12 -8H-12Z" />
    <path d="M-10 -8L-8 -38H8L10 -8Z" />
    <path d="M-14 -38V-54H-7V-48H-3V-54H3V-48H7V-54H14V-38Z" />
  </g>
);

const Base = ({ ours }) => (
  <g fill={ours ? "#ffffff" : INK} stroke={ours ? INK : PALE} strokeWidth="3.5" strokeLinejoin="round">
    <path d="M-34 0C-34 12 34 12 34 0L26 -12H-26Z" />
    <path d="M-20 -12L-26 -44L-12 -30L0 -78L12 -30L26 -44L20 -12Z" />
    <circle cy="-26" r="6" fill={ours ? "#fb923c" : "#ffffff"} />
  </g>
);

const newHero = (team, i) => {
  const [u, v] = team ? POSTS[i] : SPOTS[i];
  return { team, i, u, v, toU: u, toV: v, life: 1, down: 0, hop: i * 1.3, moving: false };
};

const MapScene = ({ playing, action }) => {
  const parts = useRef({ heroes: [], lives: [], towers: [], ourTowers: [], bases: [], trees: [], creeps: [], rings: [], score: [] }).current;
  const world = useRef({
    time: 0,
    plan: "alone",
    at: 0,
    heroes: [0, 1].flatMap((team) => [0, 1, 2, 3, 4].map((i) => newHero(team, i))),
    ping: { u: 0, v: 0, age: 9 },
    prey: 1,
    towers: [1, 1, 1],
    base: 1,
    target: -1,
    score: [0, 0],
    message: { age: 9, text: "" },
    order: null,
  }).current;

  const say = (text) => Object.assign(world.message, { age: 0, text });

  // The call: everybody goes to one place.
  const call = (u, v) => {
    if (world.plan === "won") return;
    const size = Math.abs(u) + Math.abs(v);
    const fit = size > 0.8 ? 0.8 / size : 1;
    Object.assign(world.ping, { u: clamp(u * fit, -0.6, 0.62), v: v * fit, age: 0 });
    Object.assign(world, { plan: "together", at: 0, target: -1, fallen: 0, told: false, met: 0 });
    // Nobody is left behind: who has fallen comes back right away.
    world.heroes.slice(0, 5).forEach((hero) => { hero.down = Math.min(hero.down, 0.2); });
  };

  const step = (dt) => {
    const { heroes, ping } = world;
    world.time += dt;
    world.at += dt;
    ping.age += dt;
    world.message.age += dt;
    const [ours, theirs] = [heroes.slice(0, 5), heroes.slice(5)];
    const up = (hero) => !hero.down;
    const span = spanAt(stage.width);
    const stand = (hero, u, v, [x, y], side = 1) => Object.assign(hero, { toU: u + (x * side) / span, toV: v + y / DEPTH });

    if (world.plan === "alone") {
      // Everybody walks around alone. Three enemies pick one hero and hunt together.
      ours.forEach((hero) => {
        const [u, v] = SPOTS[hero.i];
        hero.toU = u + Math.sin(world.time * 0.6 + hero.i * 2) * 0.1;
        hero.toV = v + Math.cos(world.time * 0.5 + hero.i * 3) * 0.07;
      });
      if (!up(ours[world.prey])) {
        const next = [1, 3, 0, 4, 2].find((i) => up(ours[i]) && i !== world.prey);
        if (next !== undefined) world.prey = next;
      }
      theirs.forEach((hero, i) => {
        const prey = ours[world.prey];
        const hunts = i > 0 && i < 4 && up(prey);
        const [u, v] = POSTS[i];
        stand(hero, hunts ? prey.u : u, hunts ? prey.v : v, hunts ? HUNT[i] : [0, 0]);
      });
      // After a while somebody calls the team, near the next tower.
      if (world.at > 7.5) {
        const next = world.towers.findIndex(Boolean);
        call(0.06, next < 0 ? 0 : TOWERS[next][1]);
      }
    } else if (world.plan === "together") {
      ours.forEach((hero, i) => stand(hero, ping.u, ping.v, GROUP[i]));
      const ready = ours.filter((hero) => up(hero) && Math.hypot(hero.u - hero.toU, hero.v - hero.toV) < 0.08).length;
      if (!world.met && (ready === 5 || world.at > 3.4)) world.met = world.at;
      // Three of them come first, the other two are late.
      theirs.forEach((hero, i) => {
        const early = i > 0 && i < 4;
        const comes = world.met && world.at > world.met + (early ? 0 : 1.7);
        const [u, v] = comes ? [ping.u, ping.v] : [Math.max(POSTS[i][0], ping.u + 0.3), POSTS[i][1]];
        stand(hero, u, v, comes ? GROUP[early ? i - 1 : i ? 4 : 3] : [0, 0], -1);
      });
      if (world.fallen >= 4 || (world.at > 9 && world.fallen)) {
        // The way is free: take the next tower, and when there is none left, the base.
        const standing = world.towers.map((tower, i) => (tower === 1 ? i : -1)).filter((i) => i >= 0);
        const near = (i) => Math.hypot(TOWERS[i][0] - ping.u, TOWERS[i][1] - ping.v);
        Object.assign(world, { plan: "push", at: 0, target: standing.length ? standing.sort((a, b) => near(a) - near(b))[0] : 3 });
      } else if (world.at > 11) {
        Object.assign(world, { plan: "alone", at: 0 });
      }
    } else if (world.plan === "push") {
      const [u, v] = world.target === 3 ? [0.8, 0] : TOWERS[world.target];
      ours.forEach((hero, i) => stand(hero, u - 0.04, v, GROUP[i]));
      const there = ours.filter((hero) => up(hero) && Math.hypot(hero.u - u, hero.v - v) < 0.26).length;
      if (world.target === 3) world.base = Math.max(0, world.base - there * 0.11 * dt);
      else world.towers[world.target] = Math.max(0, world.towers[world.target] - there * 0.16 * dt);
      if (world.target === 3 ? !world.base : !world.towers[world.target]) {
        if (world.target === 3) say("Victory");
        Object.assign(world, { plan: world.target === 3 ? "won" : "alone", at: 0 });
      } else if (world.at > 9) {
        Object.assign(world, { plan: "alone", at: 0 });
      }
    } else if (world.at > 4) {
      // A new game.
      Object.assign(world, { plan: "alone", at: 0, towers: [1, 1, 1], base: 1, score: [0, 0] });
      heroes.forEach((hero) => Object.assign(hero, newHero(hero.team, hero.i)));
    }

    heroes.forEach((hero) => {
      if (hero.down) {
        hero.down -= dt;
        if (hero.down <= 0) Object.assign(hero, { down: 0, life: 1, u: hero.team ? 0.8 : -0.8, v: 0 });
        return;
      }
      const [du, dv] = [hero.toU - hero.u, hero.toV - hero.v];
      const far = Math.hypot(du, dv);
      const pace = SPEED * (world.plan === "alone" ? 1 : 1.6) * dt;
      hero.moving = far > 0.02;
      if (hero.moving) {
        hero.u += (du / far) * Math.min(far, pace);
        hero.v += (dv / far) * Math.min(far, pace);
        hero.hop += dt * 13;
      }
    });

    // The fights. Every hero hits the nearest enemy.
    if (world.plan !== "won") {
      const hits = new Map();
      heroes.filter(up).forEach((hero) => {
        const others = heroes.filter((other) => up(other) && other.team !== hero.team);
        const near = others.map((other) => [Math.hypot(other.u - hero.u, other.v - hero.v), other]).sort((a, b) => a[0] - b[0])[0];
        if (near && near[0] < REACH) hits.set(near[1], (hits.get(near[1]) ?? 0) + 1);
        else hero.life = Math.min(1, hero.life + 0.12 * dt);
      });
      hits.forEach((count, hero) => {
        hero.life -= count * DAMAGE * dt;
        hero.hurt = 1;
        if (hero.life > 0) return;
        const friends = heroes.filter((other) => up(other) && other.team === hero.team && Math.hypot(other.u - hero.u, other.v - hero.v) < 0.3).length;
        const enemies = heroes.filter((other) => up(other) && other.team !== hero.team && Math.hypot(other.u - hero.u, other.v - hero.v) < 0.3).length;
        Object.assign(hero, { life: 0, down: BACK });
        world.score[hero.team ? 0 : 1] += 1;
        if (hero.team) world.fallen = (world.fallen ?? 0) + 1;
        if (!hero.team && friends === 1 && enemies > 1) say(`Alone: 1 against ${enemies}`);
        if (hero.team && !world.told && enemies > friends) {
          world.told = true;
          say(`Together: ${enemies} against ${friends}`);
        }
      });
    }
  };

  const draw = () => {
    const { width } = stage;
    const span = spanAt(width);
    const { time, ping, message, heroes, towers, base } = world;
    const spot = (u, v) => [u * span, MIDDLE + v * DEPTH];
    const place = (node, x, y, more = "") => node.setAttribute("transform", `translate(${x.toFixed(2)} ${y.toFixed(2)})${more}`);

    heroes.forEach((hero, i) => {
      const [x, y] = spot(hero.u, hero.v);
      const since = BACK - hero.down;
      const fall = hero.down ? ease(clamp(since / 0.35)) : 0;
      const hop = hero.moving && !hero.down ? Math.abs(Math.sin(hero.hop)) * 6 : 0;
      const wobble = hero.moving && !hero.down ? Math.sin(hero.hop) * 5 : 0;
      place(parts.heroes[i], x, y - hop, ` rotate(${(fall * (hero.team ? 88 : -88) + wobble).toFixed(1)})`);
      parts.heroes[i].setAttribute("opacity", hero.down ? clamp((1.6 - since) / 0.5).toFixed(2) : 1);
      const bar = parts.lives[i];
      const show = !hero.down && hero.life < 0.97;
      bar.setAttribute("opacity", show ? 1 : 0);
      if (show) bar.lastChild.setAttribute("width", (26 * Math.max(0, hero.life)).toFixed(1));
    });

    towers.forEach((tower, i) => {
      const [x, y] = spot(...TOWERS[i]);
      const shake = tower < 1 && tower > 0 ? Math.sin(time * 60) * 2.4 : 0;
      place(parts.towers[i], x + shake, y + (1 - tower) * 8, ` rotate(${((1 - tower) ** 3 * 84).toFixed(1)})`);
      parts.towers[i].setAttribute("opacity", tower ? 1 : 0.35);
    });
    const [baseX, baseY] = spot(0.88, 0);
    place(parts.bases[1], baseX + (base < 1 && base > 0 ? Math.sin(time * 60) * 3 : 0), baseY, ` scale(1 ${mix(0.16, 1, base).toFixed(3)})`);

    // Small soldiers walk down every lane and meet in the middle.
    parts.creeps.forEach((node, i) => {
      const lane = LANES[i % 3];
      const team = Math.floor(i / 3) % 2;
      const t = (((time * 0.055 + Math.floor(i / 6) * 0.03) % 0.25) / 0.25) * 0.47;
      const total = lane.slice(1).reduce((sum, [u, v], j) => sum + Math.hypot(u - lane[j][0], v - lane[j][1]), 0);
      let left = (team ? 1 - t : t) * total;
      let at = lane[0];
      for (let j = 1; j < lane.length; j += 1) {
        const length = Math.hypot(lane[j][0] - lane[j - 1][0], lane[j][1] - lane[j - 1][1]);
        if (left <= length) {
          at = [mix(lane[j - 1][0], lane[j][0], left / length), mix(lane[j - 1][1], lane[j][1], left / length)];
          break;
        }
        left -= length;
      }
      const [x, y] = spot(...at);
      place(node, x, y - 4 - Math.abs(Math.sin(time * 9 + i)) * 3);
      node.setAttribute("opacity", clamp(t * 16) * clamp((0.47 - t) * 16));
    });

    const [pingX, pingY] = spot(ping.u, ping.v);
    const live = ping.age < 3;
    [parts.ping, parts.mark].forEach((node) => node.setAttribute("opacity", live ? clamp((3 - ping.age) * 3) : 0));
    if (live) {
      place(parts.ping, pingX, pingY);
      parts.rings.forEach((ring, i) => {
        const t = clamp((((ping.age - i * 0.25) % 1) + 1) % 1);
        ring.setAttribute("rx", (t * 84).toFixed(1));
        ring.setAttribute("ry", (t * 40).toFixed(1));
        ring.setAttribute("opacity", (1 - t).toFixed(2));
      });
      place(parts.mark, pingX, pingY - 30 - Math.abs(Math.sin(ping.age * 5)) * 16, ` scale(${spring(clamp(ping.age / 0.4)).toFixed(3)})`);
    }

    [0, 1].forEach((team) => {
      if (parts.score[team].textContent !== String(world.score[team])) parts.score[team].textContent = world.score[team];
    });
    if (parts.words.textContent !== message.text) parts.words.textContent = message.text;
    const pop = message.age < 3 ? spring(clamp(message.age / 0.4)) * clamp((3 - message.age) * 4) : 0;
    parts.words.setAttribute("transform", `translate(0 96) scale(${pop.toFixed(3)})`);

    // What stands further to the front is drawn over what stands behind it.
    const pieces = [
      ...parts.trees.map((node, i) => [TREES[i][1], node]),
      ...parts.towers.map((node, i) => [TOWERS[i][1], node]),
      ...parts.ourTowers.map((node, i) => [TOWERS[i][1], node]),
      ...heroes.map((hero, i) => [hero.v + (hero.down ? -0.02 : 0), parts.heroes[i]]),
    ].sort((a, b) => a[0] - b[0]);
    const order = pieces.map(([, node]) => node);
    if (!world.order || order.some((node, i) => node !== world.order[i])) {
      parts.pieces.append(...order);
      world.order = order;
    }
  };

  const stage = useStage({ playing, step, draw, warmUp: 8.6 });
  const { width } = stage;
  const span = spanAt(width);
  const at = (u, v) => `${(u * span).toFixed(1)} ${(MIDDLE + v * DEPTH).toFixed(1)}`;
  const diamond = `M${at(-1, 0)}L${at(0, -1)}L${at(1, 0)}L${at(0, 1)}Z`;

  const gather = (u, v) => {
    call(u, v);
    stage.answer(4.5);
  };

  return (
    <Stage
      stage={stage}
      action={action}
      onAction={() => gather(0.1, 0)}
      onPress={({ x, y }) => gather(x / span, (y - MIDDLE) / DEPTH)}
      label="A board game with three lanes, a river and two teams of five. Heroes who walk alone lose against three. After a call the team fights together, wins, and takes a tower."
    >
      <path d={diamond} transform="translate(0 52)" fill={OURS} stroke={OURS} strokeWidth="46" strokeLinejoin="round" opacity="0.55" />
      <path d={diamond} transform="translate(0 26)" fill={INK} stroke={INK} strokeWidth="40" strokeLinejoin="round" />
      <path d={diamond} fill={OURS} stroke={OURS} strokeWidth="36" strokeLinejoin="round" />
      <clipPath id="map-theirs"><path d={`M${at(-0.07, -1.3)}C${at(0.12, -0.7)} ${at(-0.12, -0.3)} ${at(0.03, 0)}S${at(-0.08, 0.7)} ${at(0.06, 1.3)}L${at(1.3, 1.3)}L${at(1.3, -1.3)}Z`} /></clipPath>
      <path d={diamond} fill={THEIRS} stroke={THEIRS} strokeWidth="36" strokeLinejoin="round" clipPath="url(#map-theirs)" />

      {/* The river, then the lanes over it. */}
      <path d={`M${at(0, -0.97)}C${at(0.12, -0.7)} ${at(-0.12, -0.3)} ${at(0.03, 0)}S${at(-0.08, 0.7)} ${at(0.01, 0.98)}`} fill="none" stroke={LIGHT} strokeWidth="34" strokeLinecap="round" />
      <path d={`M${at(0, -0.9)}C${at(0.12, -0.6)} ${at(-0.1, -0.3)} ${at(0.03, 0)}S${at(-0.06, 0.6)} ${at(0.02, 0.9)}`} fill="none" stroke="#ffffff" strokeWidth="4" strokeDasharray="22 26" strokeLinecap="round" />
      {LANES.map((lane, i) => (
        <path key={i} d={`M${lane.map(([u, v]) => at(u, v)).join("L")}`} fill="none" stroke={PALE} strokeWidth="24" strokeLinejoin="round" strokeLinecap="round" />
      ))}
      {[-0.88, 0.88].map((u) => <ellipse key={u} cx={u * span} cy={MIDDLE} rx="58" ry="29" fill={PALE} />)}

      <g ref={(node) => { parts.ping = node; }} opacity="0">
        {[0, 1].map((i) => <ellipse key={i} ref={(node) => { parts.rings[i] = node; }} fill="none" stroke="#ffffff" strokeWidth="6" />)}
      </g>
      {Array.from({ length: 12 }, (_, i) => (
        <circle key={i} ref={(node) => { parts.creeps[i] = node; }} r="5.5" fill={Math.floor(i / 3) % 2 ? INK : "#ffffff"} stroke={Math.floor(i / 3) % 2 ? PALE : INK} strokeWidth="2.5" />
      ))}

      {[-1, 1].map((side, i) => (
        <g key={side} ref={(node) => { parts.bases[i] = node; }} transform={`translate(${side * 0.88 * span} ${MIDDLE})`}><Base ours={!i} /></g>
      ))}
      <g ref={(node) => { parts.pieces = node; }}>
        {TREES.map(([u, v], i) => (
          <g key={i} ref={(node) => { parts.trees[i] = node; }} transform={`translate(${at(u, v)}) scale(${0.68 + ((i * 7) % 5) * 0.08})`}>
            <path d="M0 -36L13 -8H-13Z" fill={DARK} />
            <path d="M0 -46L10 -22H-10Z" fill={DARK} />
            <path d="M-2.5 -9H2.5V0H-2.5Z" fill={INK} />
          </g>
        ))}
        {TOWERS.map(([u, v], i) => (
          <g key={i} ref={(node) => { parts.ourTowers[i] = node; }} transform={`translate(${at(-u, v)})`}><Tower ours /></g>
        ))}
        {TOWERS.map((_, i) => <g key={i} ref={(node) => { parts.towers[i] = node; }}><Tower /></g>)}
        {world.heroes.map(({ team, i }, n) => (
          <g key={n} ref={(node) => { parts.heroes[n] = node; }}>
            <Hero ours={!team} kind={i} />
            <g ref={(node) => { parts.lives[n] = node; }} opacity="0">
              <rect x="-15" y="-79" width="30" height="8" rx="2.5" fill={INK} />
              <rect x="-13" y="-77" width="26" height="4" rx="1" fill={team ? "#fb923c" : "#ffffff"} />
            </g>
          </g>
        ))}
      </g>
      <g ref={(node) => { parts.mark = node; }}>
        <path d="M-8 -52H8L5 -20H-5ZM0 -14A7 7 0 1 1 0 0A7 7 0 1 1 0 -14Z" fill="#ffffff" stroke={INK} strokeWidth="4" strokeLinejoin="round" paintOrder="stroke" />
      </g>

      {/* The score, like at the top of a match. */}
      <path d="M-92 0H92L80 42Q78 48 70 48H-70Q-78 48 -80 42Z" fill={INK} />
      <g fontSize="28" fontWeight="800" textAnchor="middle" fill="#ffffff">
        <text ref={(node) => { parts.score[0] = node; }} x="-26" y="34" />
        <text ref={(node) => { parts.score[1] = node; }} x="26" y="34" />
      </g>
      <g transform="translate(-58 38) scale(0.52)"><Hero ours kind={0} /></g>
      <g transform="translate(58 38) scale(0.52)"><Hero kind={2} /></g>
      <text ref={(node) => { parts.words = node; }} textAnchor="middle" fontSize="30" fontWeight="800" fill={INK} transform="scale(0)" />
    </Stage>
  );
};

export default MapScene;
