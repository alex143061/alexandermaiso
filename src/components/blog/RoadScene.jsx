import React, { useRef, useState } from "react";

import { INK, Stage, clamp, ease, mix, smooth, spring, useStage } from "./Stage";

const PALE = "#fff3c9";
const LIGHT = "#fde68a";
const DEEP = "#d98006";
const EARTH = "#b45309";
const ROAD = "#1b2049";

const SPEED = 118;
const LANE = 424;
const CAR = { length: 322, wheels: [72, 262], lens: [252, -106] };
const ROW = 42;

// One photo takes this long: flash, picture, flight to the sheet.
const SHOT = { flash: 0.4, fly: 0.45, land: 1.15 };

// The numbers follow a straight road, like the sample numbers in the project gallery.
const positionOf = (n) => `${(7.0619 + n * 0.0013).toFixed(4)}, ${(125.6029 + n * 0.0022).toFixed(4)}`;

const Palm = ({ size = 1 }) => (
  <g transform={`scale(${size})`}>
    <path d="M-5 0C-2 -50 4 -92 16 -138L23 -136C14 -92 9 -50 9 0Z" fill={EARTH} />
    <g fill={EARTH}>
      {[
        [-168, 78], [-142, 70], [-112, 58], [-74, 56], [-40, 68], [-12, 78], [16, 66], [160, 64],
      ].map(([angle, length]) => (
        <path key={angle} transform={`translate(19 -138) rotate(${angle})`} d={`M0 0Q${length * 0.5} -20 ${length} 10Q${length * 0.5} -4 0 5Z`} />
      ))}
    </g>
    <circle cx="14" cy="-131" r="5" fill={EARTH} />
    <circle cx="24" cy="-130" r="5" fill={EARTH} />
  </g>
);

const Hut = () => (
  <g fill={EARTH}>
    <path d="M-52 -58L0 -100L52 -58Z" />
    <path d="M-38 -58H38V-18H-38Z" />
    <path d="M-34 -18V0M34 -18V0M0 -18V0" stroke={EARTH} strokeWidth="6" />
    <path d="M-22 -48H-4V-32H-22ZM8 -48H26V-18H8Z" fill={DEEP} />
  </g>
);

const Pothole = () => (
  <g>
    <path d="M-46 1C-40 -9 -20 -8 -8 -12C10 -15 34 -10 44 -2C50 5 30 9 14 11C-8 14 -44 12 -46 1Z" fill={PALE} opacity="0.55" />
    <path d="M-40 1C-34 -6 -18 -5 -6 -8C10 -11 30 -7 38 -1C42 4 26 6 12 8C-8 10 -38 9 -40 1Z" fill={INK} />
    <path d="M46 0L62 -5L70 -1M-48 3L-62 8" stroke={PALE} strokeOpacity="0.55" strokeWidth="2" fill="none" />
  </g>
);

const Pin = () => (
  <g>
    <path d="M0 0C-6 -16 -19 -24 -19 -39A19 19 0 0 1 19 -39C19 -24 6 -16 0 0Z" fill="#ffffff" stroke={INK} strokeWidth="4" strokeLinejoin="round" />
    <circle cy="-39" r="7" fill={INK} />
  </g>
);

const Picture = ({ hole = true }) => (
  <g>
    <rect x="-27" y="-20" width="54" height="40" rx="3" fill="#ffffff" />
    <rect x="-23" y="-16" width="46" height="32" fill={ROAD} />
    {hole && <path d="M-15 2C-10 -7 12 -8 16 0C18 6 -14 9 -15 2Z" fill={INK} stroke={PALE} strokeWidth="1.5" />}
  </g>
);

// A Filipino jeepney from the side. The rig stands on its dashboard: the lens looks at the road,
// the button is on the side of the driver.
const Jeepney = ({ parts }) => (
  <g>
    <ellipse cx="164" cy="1" rx="170" ry="9" fill={INK} opacity="0.55" />
    <g ref={(node) => { parts.body = node; }}>
      {/* Inside, seen through the windows. */}
      <path d="M20 -148H236L250 -90V-50H20Z" fill={EARTH} />
      {[52, 92, 134].map((x, i) => (
        <g key={x} ref={(node) => { parts.heads[i] = node; }}>
          <path d={`M${x - 15} -84C${x - 15} -102 ${x + 15} -102 ${x + 15} -84Z`} fill={i === 1 ? PALE : LIGHT} />
          <circle cx={x} cy="-112" r="12" fill={DEEP} />
          <path d={`M${x - 13} -111C${x - 14} -130 ${x + 14} -130 ${x + 13} -114C${x + 6} -119 ${x - 4} -119 ${x - 13} -111Z`} fill={INK} />
        </g>
      ))}
      {/* The driver. */}
      <path d="M176 -84C176 -106 212 -106 212 -84Z" fill="#ffffff" />
      <circle cx="195" cy="-114" r="12.5" fill={DEEP} />
      <path d="M182 -115C181 -132 209 -132 208 -118H217V-114H196C190 -118 186 -118 182 -115Z" fill={INK} />
      <path ref={(node) => { parts.arm = node; }} fill="none" stroke="#ffffff" strokeWidth="8" strokeLinecap="round" />

      {/* The rig: breadboard, GPS antenna, button and camera. */}
      <g ref={(node) => { parts.rig = node; }}>
        <rect x="230" y="-126" width="16" height="38" rx="2" fill="#ffffff" stroke={INK} strokeWidth="2.5" />
        <rect x="229" y="-139" width="18" height="11" rx="2" fill={PALE} stroke={INK} strokeWidth="2.5" />
        <circle cx="228" cy="-114" r="5" fill="#fbbf24" stroke={INK} strokeWidth="2.5" />
        <rect x="243" y="-113" width="11" height="13" rx="2" fill={INK} />
        <circle cx="254" cy="-106.5" r="4" fill="#38bdf8" />
      </g>

      {/* Body. */}
      <path
        fillRule="evenodd"
        fill={INK}
        d="M8 -160H240C252 -160 262 -154 268 -146L240 -148L256 -92H300C312 -92 318 -84 319 -72V-34H8ZM24 -146V-88H66V-146ZM74 -146V-88H112V-146ZM120 -146V-88H158V-146ZM168 -146V-88H246L229 -146Z"
      />
      <path d="M8 -160H242C252 -160 262 -155 268 -146" fill="none" stroke={PALE} strokeWidth="3" strokeLinecap="round" />
      <path d="M14 -80H246V-50H14Z" fill={PALE} />
      <path d="M14 -72H246" stroke="#fbbf24" strokeWidth="6" />
      <path d="M118 -60H214" stroke={DEEP} strokeWidth="5" />
      <path d="M14 -45H222M254 -84H306" stroke="#fbbf24" strokeWidth="4" />
      {/* The sign on the roof, and a flag. */}
      <path d="M52 -172V-160M196 -172V-160" stroke={INK} strokeWidth="6" />
      <rect x="34" y="-205" width="182" height="36" rx="5" fill={INK} stroke={PALE} strokeWidth="3" />
      <text x="126" y="-179" textAnchor="middle" fontSize="23" fontWeight="800" letterSpacing="2" fill="#fbbf24">ROADWATCH</text>
      <path ref={(node) => { parts.flag = node; }} fill="#ffffff" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
      <path d="M17 -160V-206" stroke={INK} strokeWidth="4" strokeLinecap="round" />
      {/* Front: headlight, grille, bumper and the horse on the hood. */}
      <circle cx="298" cy="-66" r="11" fill={LIGHT} stroke={PALE} strokeWidth="3" />
      <path d="M312 -84V-46" stroke={PALE} strokeWidth="3" />
      <path d="M284 -92L286 -103C286 -109 291 -111 297 -111L302 -121L305 -117L313 -113L311 -109L305 -110C305 -105 304 -103 302 -101L309 -98L307 -95L300 -98L301 -92H297L295 -99L290 -99L288 -92Z" fill="#ffffff" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
      <path d="M302 -36H330M0 -36H22" stroke={PALE} strokeWidth="8" strokeLinecap="round" />
      {/* Fenders. */}
      <path d="M34 -34A38 38 0 0 1 110 -34Z" fill={ROAD} />
      <path d="M224 -34A38 38 0 0 1 300 -34Z" fill={ROAD} />
      <path d="M30 -34A42 42 0 0 1 114 -34M220 -34A42 42 0 0 1 304 -34" fill="none" stroke={PALE} strokeWidth="4" />
    </g>
    {CAR.wheels.map((x, i) => (
      <g key={x} ref={(node) => { parts.wheels[i] = node; }}>
        <circle r="28" fill={INK} stroke={PALE} strokeWidth="2.5" />
        <circle r="14" fill={PALE} />
        <path d="M0 -14V14M-14 0H14M-10 -10L10 10M10 -10L-10 10" stroke={INK} strokeWidth="2.5" />
        <circle r="4.5" fill={INK} />
      </g>
    ))}
  </g>
);

// A closer look at the real rig: antenna, yellow button, GPS and ESP32-CAM on one breadboard.
const Rig = ({ parts }) => (
  <g>
    <circle r="68" fill={LIGHT} stroke={INK} strokeWidth="5" />
    <g transform="rotate(-6)">
      <path d="M-24 14C-46 20 -50 -30 -23 -34M24 -20C46 -20 44 24 23 26M-24 32C-42 40 -44 8 -23 -4" fill="none" stroke={EARTH} strokeWidth="3" />
      <path d="M24 6C38 2 40 -34 22 -40" fill="none" stroke={INK} strokeWidth="3" />
      <rect x="-27" y="-58" width="54" height="116" rx="4" fill="#ffffff" stroke={INK} strokeWidth="4" />
      {Array.from({ length: 10 }, (_, i) => (
        <path key={i} d={`M-21 ${-50 + i * 11}H-12M12 ${-50 + i * 11}H21`} stroke="#c8c2dd" strokeWidth="2.5" strokeDasharray="2.5 3.5" />
      ))}
      <rect x="-15" y="-55" width="28" height="24" rx="2" fill={PALE} stroke={INK} strokeWidth="3" transform="rotate(-8 0 -43)" />
      <circle cy="-43" r="3" fill={INK} />
      <g transform="translate(0 -14)">
        <circle ref={(node) => { parts.ring = node; }} r="13" fill="none" stroke={INK} strokeWidth="3" />
        <circle r="13" fill={INK} />
        <circle ref={(node) => { parts.button = node; }} r="10" fill="#fbbf24" />
      </g>
      <rect x="-15" y="4" width="30" height="16" rx="2" fill={ROAD} stroke={INK} strokeWidth="3" />
      <rect x="-7" y="7" width="12" height="9" fill={LIGHT} />
      <rect x="-16" y="24" width="32" height="31" rx="2" fill={INK} />
      <circle cy="41" r="10" fill={ROAD} stroke="#ffffff" strokeWidth="2.5" />
      <circle ref={(node) => { parts.lens = node; }} cy="41" r="5" fill="#38bdf8" />
      <rect x="-12" y="27" width="5" height="4" fill="#ffffff" />
    </g>
  </g>
);

// Where things stand depends on how wide the drawing is.
const carAt = (width) => Math.max(-width / 2 + 6, -width * 0.17 - CAR.length / 2);
const sheetAt = (width) => ({ x: width / 2 - 302 - (width > 640 ? 10 : 0), y: width > 640 ? 26 : 16, width: 286 });
const liftAt = (width) => (width > 640 ? 0 : -28);
const rigAt = (width) => ({ x: -width / 2 + (width > 640 ? 108 : 84), y: width > 640 ? 104 : 90 });

const RoadScene = ({ playing, action }) => {
  const [count, setCount] = useState(3);
  const parts = useRef({ heads: [], wheels: [], holes: [], pins: [], palms: [], tufts: [], clouds: [], shots: [] }).current;
  const world = useRef({
    road: 0,
    time: 0,
    lift: 0,
    push: 0,
    press: 0,
    press1: 9,
    shift: 0,
    count: 3,
    holes: [260, 800, 1330].map((at) => ({ at, seen: false })),
    pins: [0, 1, 2, 3].map(() => ({ at: -9999, age: 0 })),
    shots: [0, 1, 2].map(() => ({ age: 9 })),
  }).current;

  const step = (dt) => {
    const { width } = stage;
    const front = carAt(width) + CAR.length;
    world.time += dt;
    world.road += SPEED * dt;
    world.press1 += dt;

    world.holes.forEach((hole) => {
      const x = hole.at - world.road;
      if (x < -width / 2 - 90) {
        hole.at = Math.max(...world.holes.map(({ at }) => at)) + 460 + ((hole.at * 7) % 170);
        hole.at = Math.max(hole.at, world.road + width / 2 + 90);
        hole.seen = false;
      }
      // When nobody presses, the driver does it.
      if (!hole.seen && x < front + 96 && x > front) press();
    });

    // The wheels feel every hole.
    const onHole = CAR.wheels.some((wheel) => world.holes.some(({ at }) => Math.abs(at - world.road - carAt(width) - wheel) < 30));
    world.push += ((onHole ? 7 : 0) - world.lift) * 260 * dt - world.push * 9 * dt;
    world.lift += world.push * dt;

    world.pins.forEach((pin) => { pin.age += dt; });
    world.shots.forEach((shot) => {
      const before = shot.age;
      shot.age += dt;
      if (before < SHOT.land && shot.age >= SHOT.land) {
        world.count += 1;
        world.shift = ROW;
        setCount(world.count);
      }
    });
    world.shift = smooth(world.shift, 0, 7, dt);
  };

  // One press: the photo and the position are saved together.
  const press = () => {
    const { width } = stage;
    const front = carAt(width) + CAR.length;
    const hole = world.holes.find(({ at }) => at - world.road > front - 40 && at - world.road < front + 190);
    const x = hole ? hole.at - world.road : front + 80;
    if (hole) hole.seen = true;
    const shot = world.shots.reduce((oldest, other) => (other.age > oldest.age ? other : oldest));
    if (shot.age < SHOT.land) return;
    Object.assign(shot, { age: 0, at: x + world.road, hole: Boolean(hole) });
    const pin = world.pins.reduce((oldest, other) => (other.at < oldest.at ? other : oldest));
    Object.assign(pin, { at: x + world.road, age: -0.3 });
    world.press1 = 0;
  };

  const draw = () => {
    const { width } = stage;
    const { road, time } = world;
    const move = (node, x, y, more = "") => node?.setAttribute("transform", `translate(${x.toFixed(2)} ${y.toFixed(2)})${more}`);
    const loop = (at, speed, length) => ((((at - road * speed) % length) + length) % length) - length / 2;
    const left = carAt(width);
    const bob = Math.sin(time * 11) * 0.7;

    parts.dash?.setAttribute("stroke-dashoffset", road.toFixed(1));
    move(parts.hills, -((road * 0.12) % 640), 0);
    parts.clouds.forEach((node, i) => move(node, loop(i * 420 + time * -9, 0, 1260), 0));
    parts.palms.forEach((node, i) => move(node, loop(i * 236 + ((i * 97) % 60), 0.5, 236 * parts.palms.length), 376));
    parts.tufts.forEach((node, i) => move(node, loop(i * 176, 1.25, 176 * parts.tufts.length), 462 + ((i * 37) % 26)));
    world.holes.forEach(({ at }, i) => move(parts.holes[i], at - road, LANE));
    world.pins.forEach(({ at, age }, i) => {
      const drop = clamp(age / 0.35);
      const node = parts.pins[i];
      move(node, at - road, LANE - 6 - (1 - ease(drop)) * 60, ` scale(${(1 + (1 - spring(clamp(age - 0.25))) * 0.25 * drop).toFixed(3)})`);
      node.setAttribute("opacity", drop > 0 ? 1 : 0);
    });

    // The car: the body moves up and down on the wheels and leans a little.
    move(parts.car, left, LANE + 6);
    move(parts.body, 0, bob - world.lift, ` rotate(${(world.push * 0.012).toFixed(3)} 160 -40)`);
    parts.wheels.forEach((node, i) => move(node, CAR.wheels[i], -28, ` rotate(${((road / 28) * 57.3) % 360})`));
    parts.heads.forEach((node, i) => move(node, 0, Math.sin(time * 9 + i * 1.7) * 1.2 - world.lift * 0.5));
    const wave = Math.sin(time * 13) * 5;
    parts.flag.setAttribute("d", `M17 -206Q3 ${-210 + wave} -15 ${-202 + wave}Q-1 ${-194 + wave} 17 -188Z`);

    // The hand goes to the button and back.
    const pressed = Math.exp(-(((world.press1 - 0.05) / 0.16) ** 2));
    parts.arm.setAttribute("d", `M206 -92Q214 -80 ${mix(216, 222, pressed)} ${mix(-92, -112, pressed)}`);
    parts.button.setAttribute("r", mix(10, 7.5, pressed));
    const wavefront = clamp(world.press1 / 0.6);
    parts.ring.setAttribute("r", 13 + wavefront * 34);
    parts.ring.setAttribute("opacity", 1 - wavefront);
    parts.lens.setAttribute("fill", world.press1 < 0.14 ? "#ffffff" : "#38bdf8");

    // The flash lights up the road in front of the lens.
    const flash = clamp(1 - world.press1 / SHOT.flash);
    const up = liftAt(width);
    const [lensX, lensY] = [left + CAR.lens[0], LANE + 6 + CAR.lens[1] - world.lift];
    parts.flash.setAttribute("d", `M${lensX} ${lensY}L${left + CAR.length + 8} ${LANE + 14}H${left + CAR.length + 176}Z`);
    parts.flash.setAttribute("opacity", (flash * 0.9).toFixed(3));
    const zoom = rigAt(width);
    parts.link.setAttribute("d", `M${zoom.x + 72} ${zoom.y + 8}Q${lensX - 4} ${zoom.y + 14} ${lensX - 6} ${lensY - 40 + up}`);

    const sheet = sheetAt(width);
    world.shots.forEach(({ age, at, hole }, i) => {
      const node = parts.shots[i];
      const show = age < SHOT.land;
      node.setAttribute("opacity", show ? 1 : 0);
      if (!show) return;
      const fly = ease(clamp((age - SHOT.fly) / (SHOT.land - SHOT.fly)));
      const x = mix(at - road, sheet.x + 40, fly);
      const y = mix(LANE - 66 + up, sheet.y + 34 + ROW * 2.5, fly) - Math.sin(fly * Math.PI) * 60;
      const size = mix(1.7, 0.82, fly) * spring(clamp(age / 0.45));
      move(node, x, y, ` rotate(${(Math.sin(fly * Math.PI) * 16 - 5 * (1 - fly)).toFixed(1)}) scale(${size.toFixed(3)})`);
      node.lastChild.setAttribute("opacity", hole ? 1 : 0);
    });
    move(parts.rows, 0, world.shift);
  };

  const stage = useStage({ playing, step, draw, warmUp: 4.6 });
  const { width } = stage;
  const sheet = sheetAt(width);
  const rig = rigAt(width);
  const edge = width / 2 + 20;

  const take = () => {
    press();
    stage.answer(1.6);
  };

  return (
    <Stage
      stage={stage}
      action={action}
      onAction={take}
      onPress={take}
      label="A jeepney with the ROADWATCH device drives over a road with potholes. Every press of the button takes a photo, drops a pin and adds a row to a sheet."
    >
      <g transform={`translate(0 ${liftAt(width)})`}>
        <circle cx={-width * 0.06} cy="214" r="112" fill={LIGHT} />
        {[0, 1, 2].map((i) => (
          <g key={i} ref={(node) => { parts.clouds[i] = node; }} fill={LIGHT} opacity="0.85">
            <rect x={-60 + i * 20} y={52 + i * 44} width={120 + i * 24} height="13" rx="6.5" />
            <rect x={-24 + i * 14} y={38 + i * 44} width={70} height="13" rx="6.5" />
          </g>
        ))}
        <path d="M-900 372L-520 330L-330 302L-190 250L-96 214L-40 166L2 146L30 158L52 150L112 208L186 244L320 296L560 338L900 372Z" fill={DEEP} />
        <g ref={(node) => { parts.hills = node; }} fill="#c76a06">
          {[-1, 0, 1].map((i) => (
            <path key={i} transform={`translate(${i * 640} 0)`} d="M0 376V350Q90 306 190 340T360 334T520 330T640 350V376Z" />
          ))}
        </g>
        <rect x={-edge} y="370" width={edge * 2} height="12" fill={EARTH} />
        {[1, 0.8, "hut", 1.1, 0.9, 1.2, 0.85].map((size, i) => (
          <g key={i} ref={(node) => { parts.palms[i] = node; }}>{size === "hut" ? <Hut /> : <Palm size={size} />}</g>
        ))}

        <rect x={-edge} y="376" width={edge * 2} height="76" fill={ROAD} />
        <path d={`M${-edge} 378H${edge}M${-edge} 450H${edge}`} stroke={PALE} strokeOpacity="0.5" strokeWidth="3" />
        <path ref={(node) => { parts.dash = node; }} d={`M${-edge} 397H${edge}`} stroke={PALE} strokeWidth="5" strokeDasharray="54 56" />
        {world.holes.map((_, i) => <g key={i} ref={(node) => { parts.holes[i] = node; }}><Pothole /></g>)}
        <path ref={(node) => { parts.flash = node; }} fill="#ffffff" />

        <g ref={(node) => { parts.car = node; }}><Jeepney parts={parts} /></g>
        {world.pins.map((_, i) => <g key={i} ref={(node) => { parts.pins[i] = node; }}><Pin /></g>)}

        <rect x={-edge} y="452" width={edge * 2} height="90" fill={EARTH} />
        {Array.from({ length: 8 }, (_, i) => (
          <path key={i} ref={(node) => { parts.tufts[i] = node; }} d="M-14 0Q-12 -12 -18 -20Q-6 -14 -4 -2Q-2 -16 4 -26Q6 -12 5 -2Q10 -12 20 -16Q14 -8 14 0Z" fill={DEEP} />
        ))}
      </g>

      <path ref={(node) => { parts.link = node; }} fill="none" stroke={INK} strokeWidth="4" strokeDasharray="1 9" strokeLinecap="round" />
      <g transform={`translate(${rig.x} ${rig.y})`}><Rig parts={parts} /></g>

      <g transform={`translate(${sheet.x} ${sheet.y})`}>
        <clipPath id="road-sheet"><rect y="33" width={sheet.width} height={ROW * 3 - 3} /></clipPath>
        <rect width={sheet.width} height={34 + ROW * 3} rx="8" fill="#ffffff" stroke={INK} strokeWidth="5" />
        <g clipPath="url(#road-sheet)">
          <g ref={(node) => { parts.rows = node; }}>
            {[3, 2, 1, 0].map((back) => {
              const n = count - back;
              return (
                <g key={n} transform={`translate(0 ${34 + ROW * (2 - back)})`}>
                  <path d={`M3 ${ROW - 0.5}H${sheet.width - 3}`} stroke={INK} strokeOpacity="0.15" strokeWidth="1.5" />
                  <g transform="translate(40 21) scale(0.82)"><Picture /></g>
                  <text x="82" y="27" fontSize="18" fontWeight="500" fill={INK}>{positionOf(n)}</text>
                  <g transform={`translate(${sheet.width - 22} 35) scale(0.5)`}><Pin /></g>
                </g>
              );
            })}
          </g>
        </g>
        <path d={`M2.5 35V10A7.5 7.5 0 0 1 10 2.5H${sheet.width - 10}A7.5 7.5 0 0 1 ${sheet.width - 2.5} 10V35Z`} fill={INK} />
        <g fontSize="18" fontWeight="600" fill="#ffffff">
          <text x="14" y="25">Photo</text>
          <text x="82" y="25">Position</text>
          <text x={sheet.width - 10} y="25" textAnchor="end">Map</text>
        </g>
      </g>
      {world.shots.map((_, i) => (
        <g key={i} ref={(node) => { parts.shots[i] = node; }} opacity="0">
          <Picture hole={false} />
          <path d="M-15 2C-10 -7 12 -8 16 0C18 6 -14 9 -15 2Z" fill={INK} stroke={PALE} strokeWidth="1.5" />
        </g>
      ))}
    </Stage>
  );
};

export default RoadScene;
