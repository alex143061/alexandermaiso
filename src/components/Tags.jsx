import React from "react";

const Tags = ({ tags }) => (
  <ul className="flex flex-wrap gap-2" aria-label="Built with">
    {tags.map((tag) => (
      <li
        key={tag}
        className="px-2.5 py-1 rounded-full bg-white/5 border border-white/10 text-[12px] leading-[16px] text-[#dfd9ff]"
      >
        {tag}
      </li>
    ))}
  </ul>
);

export default Tags;
