import React from "react";

import HomeScene from "./HomeScene";
import KingScene from "./KingScene";
import LockScene from "./LockScene";
import MapScene from "./MapScene";
import RoadScene from "./RoadScene";
import RobotScene from "./RobotScene";

// The drawing of every article, and the text on its button. An article without one gets a plain
// panel in its color.
const SCENES = {
  roadwatch: { Scene: RoadScene, action: "Take a photo" },
  "wraith-king": { Scene: KingScene, action: "Hit him" },
  "internet-of-things": { Scene: HomeScene },
  "dota-2": { Scene: MapScene, action: "Call the team" },
  cybersecurity: { Scene: LockScene },
  robotics: { Scene: RobotScene, action: "New line" },
};

// `controls` is a place on the page for the extra switches that some of the large drawings have.
// The browser skips all work for drawings that are far off the screen.
const Poster = ({ post, playing, large = false, controls, className = "" }) => {
  const { Scene, action } = SCENES[post.slug] ?? {};
  return (
    <div className={`relative overflow-hidden rounded-2xl [content-visibility:auto] ${className}`} style={{ background: post.color }}>
      {Scene && <Scene playing={playing} large={large} action={action} controls={controls} />}
    </div>
  );
};

export default Poster;
