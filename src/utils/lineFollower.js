// The brain of a line follower, as a small simulation. The 3D robot on the home page and the
// drawing in the robotics article both run on it. The floor is seen from above: x goes right,
// y goes down, and a heading of 0 points right. The robot knows only what its sensors see.

const STEER = 6;
const DAMPING = 0.1;
const MAX_TURN = 5;
const STEP = 1 / 120;

export const clamp = (value, low = 0, high = 1) => Math.min(high, Math.max(low, value));

// The shortest way from one angle to another.
export const angleBetween = (from, to) => Math.atan2(Math.sin(to - from), Math.cos(to - from));

const distanceToPiece = (x, y, a, b) => {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const along = clamp(((x - a.x) * dx + (y - a.y) * dy) / (dx * dx + dy * dy || 1));
  return Math.hypot(x - a.x - dx * along, y - a.y - dy * along);
};

// How far a spot on the floor is from a line, given as a list of points.
export const distanceToLine = (x, y, points) => {
  let nearest = Infinity;
  for (let i = 1; i < points.length; i += 1) {
    nearest = Math.min(nearest, distanceToPiece(x, y, points[i - 1], points[i]));
  }
  return nearest;
};

// reach: from the axle to the sensors. gap: between two sensors. track: between the wheels.
export const createFollower = ({ x, y, heading, reach, gap, track }) => ({
  x,
  y,
  heading,
  reach,
  gap,
  track,
  seen: [0, 1, 0], // left, middle, right: 0 sees floor, 1 is right above the line
  lost: false,
  searching: 0, // seconds since it saw the line
  error: 0,
  turn: 0,
  left: 0,
  right: 0,
});

const think = (robot, distanceAt, speed, dt) => {
  const cos = Math.cos(robot.heading);
  const sin = Math.sin(robot.heading);
  const noseX = robot.x + cos * robot.reach;
  const noseY = robot.y + sin * robot.reach;
  robot.seen = [1, 0, -1].map((side) => {
    const offset = side * robot.gap;
    return clamp(1 - distanceAt(noseX + sin * offset, noseY - cos * offset) / robot.gap);
  });

  // Above zero: the line is on the left. With no line in sight it turns to the last side, first
  // sharp and then wider and wider, so it searches the floor in a spiral.
  const total = robot.seen[0] + robot.seen[1] + robot.seen[2];
  robot.lost = total < 0.04;
  robot.searching = robot.lost ? robot.searching + dt : 0;
  const wide = 1 + Math.max(0, robot.searching - 0.5) * 1.5;
  const error = robot.lost ? (robot.error < 0 ? -1.2 : 1.2) / wide : (robot.seen[0] - robot.seen[2]) / total;
  const change = (error - robot.error) / dt;
  robot.error = error;
  robot.turn = clamp(STEER * error + DAMPING * change, -MAX_TURN, MAX_TURN);

  // Two motors do all the steering: the wheel on the outside of the turn runs faster.
  const forward = speed * (1 - 0.35 * Math.min(1, Math.abs(error)));
  robot.left = forward - (robot.turn * robot.track) / 2;
  robot.right = forward + (robot.turn * robot.track) / 2;
  robot.heading -= ((robot.right - robot.left) / robot.track) * dt;
  robot.x += Math.cos(robot.heading) * forward * dt;
  robot.y += Math.sin(robot.heading) * forward * dt;
};

// Moves the robot for `dt` seconds. `distanceAt(x, y)` says how far a spot is from the line.
export const driveFollower = (robot, distanceAt, speed, dt) => {
  const steps = Math.max(1, Math.ceil(dt / STEP));
  for (let i = 0; i < steps; i += 1) think(robot, distanceAt, speed, dt / steps);
};
