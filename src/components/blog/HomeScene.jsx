import React, { useRef, useState } from "react";

import { INK, Stage, clamp, ease, mix, smooth, spring, useStage } from "./Stage";

const PALE = "#dcf4ff";
const LIGHT = "#a6e0fd";
const MIDDLE = "#1795d4";
const DEEP = "#0b6aa3";
const DARK = "#0a4c78";

const GROUND = 424;
const HUB = [-55, 162];
const TRIP = 0.85; // seconds for a message, one way

// Wires run inside the walls, from every device to the board in the attic.
const WIRES = {
  light: [[-128, 122], [-128, 176], [-55, 176], HUB],
  heat: [[-45, 214], [-45, 176], [-55, 176], HUB],
  fan: [[-112, 176], [-55, 176], HUB],
  lamp: [[-112, 300], [-17, 300], [-17, 176], [-55, 176], HUB],
  door: [[68, 372], [94, 372], [94, 300], [-17, 300], [-17, 176], [-55, 176], HUB],
  soil: [[196, 452], [94, 452], [94, 300], [-17, 300], [-17, 176], [-55, 176], HUB],
  water: [[134, 452], [94, 452], [94, 300], [-17, 300], [-17, 176], [-55, 176], HUB],
};

const lengthOf = ([a, b]) => Math.hypot(b[0] - a[0], b[1] - a[1]);
const piecesOf = (wire) => wire.slice(1).map((point, i) => [wire[i], point]);

// The place on a wire: 0 is the device, 1 is the board.
const onWire = (name, amount) => {
  const pieces = piecesOf(WIRES[name]);
  let left = amount * pieces.reduce((sum, piece) => sum + lengthOf(piece), 0);
  for (const piece of pieces) {
    const length = lengthOf(piece);
    if (left <= length) return [mix(piece[0][0], piece[1][0], left / length), mix(piece[0][1], piece[1][1], left / length)];
    left -= length;
  }
  return HUB;
};

const BUBBLES = {
  light: { x: -128, y: 96 },
  heat: { x: -45, y: 206 },
  soil: { x: 176, y: 336 },
  door: { x: 40, y: 318 },
};

const Plant = () => (
  <g fill="none" stroke={INK} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M0 0C2 -22 -2 -44 0 -66" />
    <g data-leaf="-1"><path d="M0 -24C-12 -44 -30 -42 -34 -34C-28 -22 -12 -18 0 -24Z" fill={LIGHT} strokeWidth="4" /></g>
    <g data-leaf="1"><path d="M0 -36C12 -56 30 -54 34 -46C28 -34 12 -30 0 -36Z" fill={PALE} strokeWidth="4" /></g>
    <circle cy="-72" r="12" fill="#ffffff" strokeWidth="4" />
    <circle cy="-72" r="4" fill={INK} stroke="none" />
  </g>
);

const Land = ({ width, edge }) => (
  <>
    <path d={`M${-edge} 392Q${-edge * 0.6} 300 ${-edge * 0.2} 366T${edge * 0.5} 340T${edge} 372V560H${-edge}Z`} />
    {width > 700 && (
      <g opacity="0.85">
        <circle cx={-width / 2 + 30} cy="330" r="46" />
        <circle cx={-width / 2 + 68} cy="352" r="34" />
        <rect x={-width / 2 + 36} y="360" width="12" height="70" />
      </g>
    )}
  </>
);

const Cat = ({ parts }) => (
  <g>
    <path ref={(node) => { parts.tail = node; }} fill="none" stroke={INK} strokeWidth="7" strokeLinecap="round" />
    <path d="M-20 0C-24 -26 -8 -34 4 -30C14 -26 16 -12 14 0Z" fill={INK} />
    <path d="M0 -30L-2 -48L8 -41H16L25 -48L24 -28C22 -18 2 -18 0 -30Z" fill={INK} />
    <circle cx="8" cy="-32" r="2.6" fill="#ffffff" />
    <circle cx="18" cy="-32" r="2.6" fill="#ffffff" />
  </g>
);

const HomeScene = ({ playing }) => {
  const [night, setNight] = useState(false);
  const parts = useRef({ messages: [], drops: [], plants: [], stars: [], clouds: [], bars: [], rooms: {} }).current;
  const world = useRef({
    time: 0,
    night: false,
    dark: 0,
    next: 13,
    heat: 27,
    soil: 46,
    lamp: { on: false, level: 0, own: 0 },
    fan: { on: false, level: 0, own: 0, turn: 0 },
    water: { on: false, level: 0, own: 0 },
    door: { on: false, level: 0, own: 0 }, // on: open
    locked: 0,
    messages: [0, 1, 2, 3, 4].map(() => ({ time: 9 })),
    told: {},
    bubble: { age: 9, at: "light", text: "" },
    beat: 9,
  }).current;

  const send = (wire, back, done) => {
    const free = world.messages.reduce((oldest, other) => (other.time > oldest.time ? other : oldest));
    Object.assign(free, { time: 0, wire, back, done, over: false });
  };

  // A sensor says something. The board answers by switching the right thing.
  const report = (sensor, text, answers) => {
    Object.assign(world.bubble, { age: 0, at: sensor, text });
    send(sensor, false, () => {
      world.beat = 0;
      answers.forEach(([device, on]) => send(device, true, () => { world[device].on = on; }));
    });
  };

  const change = (toNight) => {
    world.night = toNight;
    world.next = 13;
    setNight(toNight);
  };

  const step = (dt) => {
    world.time += dt;
    world.next -= dt;
    world.beat += dt;
    world.bubble.age += dt;
    if (world.next < 0) change(!world.night);
    world.dark = smooth(world.dark, world.night ? 1 : 0, 2.2, dt);

    world.messages.forEach((message) => {
      message.time += dt;
      if (!message.over && message.done && message.time >= TRIP) {
        message.over = true;
        message.done();
      }
    });

    // What the sensors measure.
    const { lamp, fan, water, door } = world;
    world.heat += ((world.night ? 21 : 33) - (fan.on ? 4 : 0) - world.heat) * 0.16 * dt;
    world.soil = clamp(world.soil + (water.on ? 17 : -3.4) * dt, 0, 100);
    [lamp, fan, water, door].forEach((device) => {
      device.level = smooth(device.level, device.on ? 1 : 0, device === fan ? 1.6 : 6, dt);
      device.own = Math.max(0, device.own - dt);
    });
    fan.turn += fan.level * 15 * dt;
    world.locked = smooth(world.locked, world.night && !door.on ? 1 : 0, 6, dt);

    // The rules on the board. A thing that somebody switched by hand is left alone for a while.
    const ask = (rule, when, sensor, text, answers) => {
      if (!when) world.told[rule] = false;
      else if (!world.told[rule] && world.bubble.age > 1.5) {
        world.told[rule] = true;
        report(sensor, text, answers.filter(([device]) => !world[device].own));
      }
    };
    ask("dark", world.dark > 0.6, "light", "It is dark", [["lamp", true], ["door", false]]);
    ask("bright", world.dark < 0.3 && lamp.on && !lamp.own, "light", "Good morning", [["lamp", false]]);
    ask("hot", world.heat > 29.5 && !fan.on, "heat", "It is hot", [["fan", true]]);
    ask("cool", world.heat < 25 && fan.on, "heat", "Cool enough", [["fan", false]]);
    ask("dry", world.soil < 26 && !water.on, "soil", "Soil is dry", [["water", true]]);
    ask("wet", world.soil > 84 && water.on, "soil", "Enough", [["water", false]]);
  };

  const switchIt = (device) => (event) => {
    event.stopPropagation();
    world[device].own = 7;
    const on = !world[device].on;
    send(device, false, () => {
      world.beat = 0;
      send(device, true, () => { world[device].on = on; });
    });
    stage.answer(2.4);
  };

  const draw = () => {
    const { width } = stage;
    const { time, dark, lamp, fan, water, door, bubble } = world;
    const place = (node, x, y, more = "") => node.setAttribute("transform", `translate(${x.toFixed(2)} ${y.toFixed(2)})${more}`);

    // Day and night: sun and moon sit on one big wheel.
    parts.shade.setAttribute("opacity", (dark * 0.72).toFixed(3));
    parts.landShade.setAttribute("opacity", (dark * 0.55).toFixed(3));
    parts.wheel.setAttribute("transform", `rotate(${(dark * 180).toFixed(2)})`);
    parts.stars.forEach((node, i) => node.setAttribute("opacity", (dark * (0.55 + 0.45 * Math.sin(time * 2 + i * 1.9))).toFixed(2)));
    parts.clouds.forEach((node, i) => {
      const span = width + 260;
      place(node, ((((i * 0.37 * span + time * (7 + i * 3)) % span) + span) % span) - span / 2, 64 + i * 58);
    });

    // Rooms are bright by day. At night only the living room with the lamp is.
    const lit = (extra) => `rgb(${[[220, 14], [244, 58], [255, 98]].map(([day, late]) => Math.round(mix(day, late, dark * (1 - extra)))).join()})`;
    parts.rooms.living.setAttribute("fill", lit(lamp.level));
    ["bed", "study", "hall", "attic"].forEach((room) => parts.rooms[room].setAttribute("fill", lit(room === "hall" ? lamp.level * 0.35 : 0)));
    parts.beam.setAttribute("opacity", (lamp.level * mix(0.45, 0.8, dark)).toFixed(3));
    parts.bulb.setAttribute("fill", lamp.level > 0.4 ? "#ffffff" : DEEP);

    // The fan is seen from the side, so its blades get longer and shorter.
    parts.blades.setAttribute("d", [0, 1, 2].map((i) => `M0 0H${(Math.cos(fan.turn + (i * Math.PI * 2) / 3) * 58).toFixed(1)}`).join(""));
    parts.curtain.setAttribute("d", `M-192 192H-172Q${-172 + fan.level * (16 + Math.sin(time * 7) * 7)} 222 ${-174 + fan.level * (26 + Math.sin(time * 7 - 1) * 9)} 252H-192Z`);
    parts.heat.textContent = `${Math.round(world.heat)}°`;

    parts.leaf.setAttribute("transform", `translate(12 0) scale(${mix(1, 0.24, door.level).toFixed(3)} 1)`);
    parts.lock.setAttribute("fill", world.locked > 0.5 ? "#ffffff" : INK);
    parts.shackle.setAttribute("transform", `translate(0 ${mix(-5, 0, world.locked).toFixed(2)})`);

    // Plants hang when they are thirsty.
    const thirst = 1 - clamp((world.soil - 12) / 46);
    parts.plants.forEach((node, i) => {
      node.setAttribute("transform", `rotate(${(Math.sin(time * 1.7 + i) * 2 + thirst * 9).toFixed(2)}) scale(1 ${mix(1, 0.8, thirst).toFixed(3)})`);
      node.querySelectorAll("[data-leaf]").forEach((leaf) => {
        const side = Number(leaf.dataset.leaf);
        leaf.setAttribute("transform", `rotate(${(thirst * 66 * side).toFixed(1)} 0 ${side < 0 ? -24 : -36})`);
      });
    });
    parts.drops.forEach((node, i) => {
      node.setAttribute("opacity", water.level.toFixed(2));
      node.setAttribute("stroke-dashoffset", (-time * 90 - i * 7).toFixed(1));
    });
    parts.moist.setAttribute("width", (56 * world.soil / 100).toFixed(1));

    // The screen upstairs shows what the sensors measure.
    [clamp((world.heat - 18) / 16), world.soil / 100, 1 - dark].forEach((value, i) => {
      const height = 6 + value * 30;
      parts.bars[i].setAttribute("height", height.toFixed(1));
      parts.bars[i].setAttribute("y", (250 - height).toFixed(1));
    });
    const wag = Math.sin(time * 2.6) * 9;
    parts.tail.setAttribute("d", `M-18 -4C-36 -4 -38 ${-20 + wag} ${-32 - wag * 0.4} ${-32 + wag * 0.3}`);

    world.messages.forEach(({ time: age, wire, back }, i) => {
      const node = parts.messages[i];
      const amount = ease(clamp(age / TRIP));
      node.setAttribute("opacity", wire && age < TRIP ? 1 : 0);
      if (wire && age < TRIP) place(node, ...onWire(wire, back ? 1 - amount : amount));
    });
    const ring = clamp(world.beat / 0.9);
    parts.waves.setAttribute("opacity", (1 - ring).toFixed(2));
    parts.waves.setAttribute("transform", `scale(${(0.7 + ring * 0.5).toFixed(2)})`);

    // What a sensor says, in a bubble next to it.
    const spot = BUBBLES[bubble.at];
    const pop = bubble.age < 2.1 ? spring(clamp(bubble.age / 0.4)) * (1 - ease(clamp((bubble.age - 1.8) / 0.3))) : 0;
    if (parts.words.textContent !== bubble.text) {
      parts.words.textContent = bubble.text;
      const wide = bubble.text.length * 11 + 30;
      parts.cloud.setAttribute("d", `M${-wide / 2 + 8} -52H${wide / 2 - 8}Q${wide / 2} -52 ${wide / 2} -44V-22Q${wide / 2} -14 ${wide / 2 - 8} -14H9L0 0L-9 -14H${-wide / 2 + 8}Q${-wide / 2} -14 ${-wide / 2} -22V-44Q${-wide / 2} -52 ${-wide / 2 + 8} -52Z`);
    }
    place(parts.bubble, spot.x, spot.y, ` scale(${Math.max(0, pop).toFixed(3)})`);
  };

  const stage = useStage({ playing, step, draw, warmUp: 5 });
  const { width } = stage;
  const edge = width / 2 + 20;
  const offset = -Math.max(0, width - 560) * 0.16;
  const right = edge - offset;
  // Small drawings need room for the button, so everything moves up a little.
  const lift = width > 640 ? 0 : -28;

  const turn = () => {
    change(!world.night);
    stage.answer(4.5);
  };

  const device = { cursor: "pointer" };

  return (
    <Stage
      stage={stage}
      action={night ? "Make it day" : "Make it night"}
      onAction={turn}
      label="A house, cut open. Sensors for light, heat and soil send messages to a small board in the attic, and the board switches the lamp, the fan, the sprinkler and the door lock."
    >
      <rect ref={(node) => { parts.shade = node; }} x={-edge} y="-10" width={edge * 2} height="520" fill="#07204a" opacity="0" />
      {Array.from({ length: 16 }, (_, i) => (
        <circle key={i} ref={(node) => { parts.stars[i] = node; }} cx={((i * 0.618) % 1) * width - width / 2} cy={16 + ((i * 53) % 210)} r={i % 3 ? 2 : 3} fill="#ffffff" opacity="0" />
      ))}
      <g transform={`translate(${width / 2 - (width > 640 ? 150 : 74)} 330)`}>
        <g ref={(node) => { parts.wheel = node; }}>
          <circle cy="-246" r="46" fill="#ffffff" />
          <path d="M-14 206A44 44 0 1 0 30 262A36 36 0 1 1 -14 206Z" fill="#ffffff" transform="rotate(180 0 246)" />
        </g>
      </g>
      {[1, 0.75, 1.2].map((size, i) => (
        <g key={i} ref={(node) => { parts.clouds[i] = node; }}>
          <path transform={`scale(${size})`} d="M-52 0A18 18 0 0 1 -34 -20A26 26 0 0 1 14 -28A20 20 0 0 1 46 -14A12 12 0 0 1 50 0Z" fill={PALE} opacity="0.75" />
        </g>
      ))}
      <g fill={MIDDLE} transform={`translate(0 ${lift})`}><Land width={width} edge={edge} /></g>
      <g ref={(node) => { parts.landShade = node; }} fill="#07204a" opacity="0" transform={`translate(0 ${lift})`}><Land width={width} edge={edge} /></g>

      <g transform={`translate(${offset} ${lift})`}>
        <rect x={-edge - offset} y={GROUND} width={edge * 2} height="130" fill={DARK} />

        {/* Rooms. */}
        <rect ref={(node) => { parts.rooms.bed = node; }} x="-202" y="176" width="186" height="126" />
        <rect ref={(node) => { parts.rooms.study = node; }} x="-20" y="176" width="114" height="126" />
        <rect ref={(node) => { parts.rooms.living = node; }} x="-202" y="300" width="186" height="126" />
        <rect ref={(node) => { parts.rooms.hall = node; }} x="-20" y="300" width="114" height="126" />
        <path ref={(node) => { parts.rooms.attic = node; }} d="M-206 178L-55 80L96 178Z" />

        {/* Bedroom: window, fan, bed and thermostat. */}
        <path d="M-188 194H-150V250H-188Z" fill={MIDDLE} stroke={INK} strokeWidth="4" />
        <path ref={(node) => { parts.curtain = node; }} fill="#ffffff" stroke={INK} strokeWidth="3" />
        <path d="M-192 298V262M-192 280H-92M-92 298V278" stroke={INK} strokeWidth="6" strokeLinecap="round" />
        <path d="M-190 280V268Q-190 262 -182 262H-168Q-160 262 -160 268V280Z" fill="#ffffff" stroke={INK} strokeWidth="4" />
        <path d="M-160 280V270Q-160 258 -146 258H-104Q-94 258 -94 270V280Z" fill={MIDDLE} stroke={INK} strokeWidth="4" />
        <g onClick={switchIt("fan")} style={device}>
          <rect x="-174" y="180" width="124" height="44" fill="transparent" />
          <path d="M-112 178V204" stroke={INK} strokeWidth="5" />
          <path ref={(node) => { parts.blades = node; }} transform="translate(-112 206)" stroke={INK} strokeWidth="8" strokeLinecap="round" fill="none" />
          <circle cx="-112" cy="207" r="8" fill="#ffffff" stroke={INK} strokeWidth="4" />
        </g>
        <rect x="-66" y="212" width="40" height="34" rx="5" fill="#ffffff" stroke={INK} strokeWidth="4" />
        <text ref={(node) => { parts.heat = node; }} x="-45" y="235" textAnchor="middle" fontSize="18" fontWeight="700" fill={INK} />

        {/* Study: a screen with the numbers. */}
        <rect x="-2" y="200" width="78" height="58" rx="4" fill={INK} />
        {["#ffffff", "#38bdf8", PALE].map((color, i) => (
          <rect key={color} ref={(node) => { parts.bars[i] = node; }} x={10 + i * 21} width="14" fill={color} />
        ))}
        <path d="M37 258V270M-8 272H82M0 272V300M74 272V300" stroke={INK} strokeWidth="6" strokeLinecap="round" />
        <path d="M52 270V258H64V270" fill="#ffffff" stroke={INK} strokeWidth="3" />

        {/* Living room: lamp, sofa, somebody with a book, and the cat. */}
        <path ref={(node) => { parts.beam = node; }} d="M-126 344H-98L-58 424H-166Z" fill="#ffffff" opacity="0" />
        <path d="M-190 420V384Q-190 372 -178 372H-88Q-76 372 -76 384V420Z" fill={DEEP} stroke={INK} strokeWidth="4" />
        <path d="M-194 424V398Q-194 390 -186 390T-178 398V402H-88V398Q-88 390 -80 390T-72 398V424Z" fill={MIDDLE} stroke={INK} strokeWidth="4" strokeLinejoin="round" />
        <g>
          <path d="M-168 402V380Q-168 364 -152 364T-136 380V402Z" fill="#ffffff" stroke={INK} strokeWidth="4" />
          <circle cx="-152" cy="350" r="13" fill={LIGHT} stroke={INK} strokeWidth="4" />
          <path d="M-166 350C-168 330 -136 330 -138 348C-146 344 -156 342 -166 350Z" fill={INK} />
          <path d="M-152 402H-124L-120 422" fill="none" stroke={INK} strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M-146 386L-130 380M-138 372L-122 376L-124 392L-140 388Z" fill={PALE} stroke={INK} strokeWidth="3.5" strokeLinejoin="round" />
        </g>
        <g transform="translate(-92 402)"><Cat parts={parts} /></g>
        <path d="M-48 424V398M-62 398H-34" stroke={INK} strokeWidth="5" strokeLinecap="round" />
        <path d="M-56 396L-54 382H-42L-40 396Z" fill="#ffffff" stroke={INK} strokeWidth="3.5" strokeLinejoin="round" />
        <path d="M-48 382C-60 372 -58 360 -50 358C-48 364 -46 364 -44 356C-36 360 -36 374 -48 382Z" fill={MIDDLE} stroke={INK} strokeWidth="3" />
        <g onClick={switchIt("lamp")} style={device}>
          <rect x="-144" y="302" width="64" height="52" fill="transparent" />
          <path d="M-112 302V322" stroke={INK} strokeWidth="4" />
          <circle ref={(node) => { parts.bulb = node; }} cx="-112" cy="343" r="7" />
          <path d="M-134 344L-122 322H-102L-90 344Z" fill={INK} strokeLinejoin="round" stroke={INK} strokeWidth="4" />
        </g>

        {/* Hall: the door and its lock. */}
        <g onClick={switchIt("door")} style={device}>
          <rect x="10" y="326" width="58" height="98" fill={LIGHT} stroke={INK} strokeWidth="5" />
          <path d="M12 400Q30 388 48 398T66 394V422H12Z" fill={MIDDLE} />
          <g ref={(node) => { parts.leaf = node; }}>
            <rect y="328" width="54" height="94" fill={DEEP} stroke={INK} strokeWidth="3" />
            <path d="M10 340H44V366H10ZM10 376H34V410H10Z" fill="none" stroke={INK} strokeWidth="3" />
            <g transform="translate(43 390)">
              <path ref={(node) => { parts.shackle = node; }} d="M-5 -4V-9A5 5 0 0 1 5 -9V-4" fill="none" stroke="#ffffff" strokeWidth="3" />
              <rect ref={(node) => { parts.lock = node; }} x="-8" y="-5" width="16" height="13" rx="2" stroke="#ffffff" strokeWidth="2.5" />
            </g>
          </g>
        </g>

        {/* Walls, floors and roof, with the wires inside. */}
        <path d="M-202 176V424M94 176V424M-17 176V424M-206 176H98M-206 300H98M-206 424H98" fill="none" stroke={INK} strokeWidth="11" strokeLinecap="square" />
        <path d={`M94 424V452H${right}`} fill="none" stroke={INK} strokeWidth="11" />
        <path d="M-236 192L-55 74L126 192" fill="none" stroke={INK} strokeWidth="18" strokeLinejoin="round" strokeLinecap="round" />
        <path d="M-236 186L-55 68L126 186" fill="none" stroke={PALE} strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" />
        {Object.entries(WIRES).map(([name, wire]) => (
          <path key={name} d={`M${wire.map((point) => point.join(" ")).join("L")}`} fill="none" stroke="#38bdf8" strokeWidth="2.5" />
        ))}

        {/* The board in the attic, and the light sensor on the roof. */}
        <g transform={`translate(${HUB[0]} ${HUB[1] - 14})`}>
          <g transform="translate(0 -16)">
            <g ref={(node) => { parts.waves = node; }} fill="none" stroke={INK} strokeWidth="4" strokeLinecap="round">
              <path d="M-11 -8A16 16 0 0 1 11 -8M-19 -17A27 27 0 0 1 19 -17" />
            </g>
          </g>
          <rect x="-38" y="-12" width="76" height="28" rx="4" fill={INK} />
          <rect x="-28" y="-7" width="30" height="18" rx="2" fill="#ffffff" />
          <path d="M8 -6V10M14 -6V10M20 -6V10" stroke="#38bdf8" strokeWidth="2.5" />
          <circle cx="30" cy="2" r="4" fill="#ffffff" />
          <path d="M-32 -15H34M-32 19H34" stroke={INK} strokeWidth="4" strokeDasharray="3 5" />
        </g>
        <path d="M-137 118A9 9 0 0 1 -119 118Z" fill="#ffffff" stroke={INK} strokeWidth="4" strokeLinejoin="round" />

        {/* Garden: sprinkler, plants and the sensor in the soil. */}
        <g onClick={switchIt("water")} style={device}>
          <rect x="104" y="330" width={Math.max(120, right - 124)} height="100" fill="transparent" />
          {[0, 1, 2].map((i) => (
            <path
              key={i}
              ref={(node) => { parts.drops[i] = node; }}
              d={`M134 392Q${158 + i * 16} ${344 - i * 14} ${184 + i * 34} ${GROUND - 4}`}
              fill="none"
              stroke="#ffffff"
              strokeWidth="5"
              strokeLinecap="round"
              strokeDasharray="1 14"
              opacity="0"
            />
          ))}
          <path d={`M134 ${GROUND}V398M126 396H142L138 388H130Z`} fill="#ffffff" stroke={INK} strokeWidth="5" strokeLinejoin="round" />
          {(width > 900 ? [172, 214, 256, 298, 340] : width > 640 ? [170, 214, 258, 302] : [168, 210]).map((x, i) => (
            <g key={x} transform={`translate(${x} ${GROUND + 2})`}><g ref={(node) => { if (node) parts.plants[i] = node; else delete parts.plants[i]; }}><Plant /></g></g>
          ))}
        </g>
        <g transform={`translate(196 ${GROUND + 28})`}>
          <rect x="-34" y="-12" width="68" height="24" rx="5" fill="#ffffff" stroke={INK} strokeWidth="4" />
          <rect ref={(node) => { parts.moist = node; }} x="-28" y="-6" height="12" rx="2" fill="#38bdf8" />
        </g>

        {world.messages.map((_, i) => <circle key={i} ref={(node) => { parts.messages[i] = node; }} r="8" fill="#ffffff" stroke={INK} strokeWidth="3" opacity="0" />)}
        <g ref={(node) => { parts.bubble = node; }} transform="scale(0)">
          <path ref={(node) => { parts.cloud = node; }} fill="#ffffff" stroke={INK} strokeWidth="4" strokeLinejoin="round" />
          <text ref={(node) => { parts.words = node; }} y="-26" textAnchor="middle" fontSize="19" fontWeight="700" fill={INK} />
        </g>
      </g>
    </Stage>
  );
};

export default HomeScene;
