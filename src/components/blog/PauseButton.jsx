import React from "react";

const PauseButton = ({ playing, onChange, className = "" }) => (
  <button
    type="button"
    onClick={() => onChange(!playing)}
    className={`shrink-0 self-start sm:self-auto px-5 h-11 rounded-lg bg-white/10 hover:bg-white/20 text-white text-[15px] transition-colors ${className}`}
  >
    {playing ? "Pause" : "Play"}
  </button>
);

export default PauseButton;
