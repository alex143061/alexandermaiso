import { angleBetween, clamp } from "./lineFollower";

// The line that runs down the whole home page. It leaves the first screen where the big robot
// stands, runs down the empty margins, and crosses the page in the gaps between two sections.
const STEP = 6;

const ease = (t) => t * t * (3 - 2 * t);

// start: where the robot stands on the first screen. crossings: heights where the line changes
// sides. left and right: the middle of the margins. end: where the line stops. The line never goes up.
export const makeTrack = ({ start, crossings, left, right, end, sway, bend }) => {
  const points = [{ x: start.x, y: start.y, s: 0, cross: 0 }];
  const add = (x, y, cross) => {
    const last = points[points.length - 1];
    const length = Math.hypot(x - last.x, y - last.y);
    if (length > 0.01) points.push({ x, y, s: last.s + length, cross });
  };

  const down = (x, to) => {
    const from = points[points.length - 1].y;
    const length = to - from;
    if (length <= 0) return;
    const steps = Math.ceil(length / STEP);
    const waves = Math.round(length / 420);
    for (let i = 1; i <= steps; i += 1) {
      const t = i / steps;
      const edge = ease(clamp((Math.min(t, 1 - t) * length) / 160));
      add(x + Math.sin(t * waves * Math.PI * 2) * sway * edge, from + length * t, 0);
    }
  };

  const across = (toX, y) => {
    const from = points[points.length - 1];
    const way = Math.sign(toX - from.x);
    const width = Math.abs(toX - from.x);
    const r = Math.min(bend, width / 2);
    const steps = Math.ceil((r * Math.PI) / 2 / STEP);
    for (let i = 1; i <= steps; i += 1) {
      const a = ((i / steps) * Math.PI) / 2;
      add(from.x + way * r * (1 - Math.cos(a)), y - r + r * Math.sin(a), 0);
    }
    const straight = width - 2 * r;
    const pieces = Math.max(1, Math.ceil(straight / STEP));
    for (let i = 1; i <= pieces; i += 1) {
      const t = i / pieces;
      add(from.x + way * (r + straight * t), y, ease(clamp((Math.min(t, 1 - t) * straight) / 90)));
    }
    for (let i = 1; i <= steps; i += 1) {
      const a = ((i / steps) * Math.PI) / 2;
      add(toX - way * r * (1 - Math.sin(a)), y + r * (1 - Math.cos(a)), 0);
    }
  };

  let x = start.x;
  crossings.forEach((y, i) => {
    down(x, y - bend);
    x = i % 2 ? left : right;
    across(x, y);
  });
  down(x, end);

  const { s: length } = points[points.length - 1];
  const find = (key, value) => {
    let low = 0;
    let high = points.length - 1;
    while (low < high) {
      const middle = (low + high) >> 1;
      if (points[middle][key] < value) low = middle + 1;
      else high = middle;
    }
    return low;
  };

  return {
    points,
    length,
    // How far along the line the page height `y` is reached.
    reach: (y) => points[find("y", y)].s,
    at: (s) => {
      const i = clamp(find("s", s), 1, points.length - 1);
      const a = points[i - 1];
      const b = points[i];
      const t = clamp((s - a.s) / (b.s - a.s || 1));
      return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, cross: a.cross + (b.cross - a.cross) * t };
    },
    // Taken over a short piece, so the robot turns smoothly.
    heading(s, span) {
      const a = this.at(clamp(s - span, 0, length));
      const b = this.at(clamp(s + span, 0, length));
      return Math.atan2(b.y - a.y, b.x - a.x);
    },
  };
};

// Drives along the track towards `goal`. It turns around on the spot for a longer way back, and
// simply rolls backwards for a short one.
export const driveAlong = (robot, track, goal, size, dt) => {
  const away = goal - robot.s;
  if (away * robot.way < -size * 0.9) robot.way = Math.sign(away);
  const wanted = track.heading(robot.s, size * 0.3) + (robot.way < 0 ? Math.PI : 0);
  const off = angleBetween(robot.heading, wanted);
  const turn = clamp(off * 14, -9, 9);
  robot.heading += clamp(turn * dt, -Math.abs(off), Math.abs(off));
  robot.turn = turn;
  const aligned = clamp(Math.cos(off) * 1.5 - 0.5);
  const speed = clamp(away * 3.5, -2600, 2600) * aligned;
  robot.speed += (speed - robot.speed) * (1 - Math.exp(-14 * dt));
  robot.s = clamp(robot.s + robot.speed * dt, 0, track.length);
  return Math.abs(away) > 0.5 || Math.abs(robot.speed) > 2 || Math.abs(off) > 0.01;
};
