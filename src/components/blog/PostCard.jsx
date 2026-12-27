import React, { useRef } from "react";
import { FiArrowRight } from "react-icons/fi";

import { dateOf } from "../../constants/posts";
import Poster from "./Poster";
import PostLink, { morphStyle } from "./PostLink";

// One article: its drawing, and the text that leads to it. `beside` puts the text next to the
// drawing on large screens, on the "left" or on the "right". `morph`: the visitor comes back from
// this article, so its large drawing shrinks into this one.
const PostCard = ({ post, playing, beside, morph, posterClass, className = "" }) => {
  const poster = useRef(null);
  return (
    <article className={`${beside ? "grid lg:grid-cols-12 gap-x-8 items-center" : ""} ${className}`}>
      <div ref={poster} data-post={post.slug} style={morph ? morphStyle : undefined} className={beside ? `lg:col-span-8 ${beside === "left" ? "lg:order-2" : ""}` : ""}>
        <Poster post={post} playing={playing} className={posterClass} />
      </div>
      <div className={`group relative mt-5 ${beside ? "lg:col-span-4 lg:mt-0" : ""}`}>
        <p className="flex flex-wrap gap-x-4 text-[15px] leading-[24px] text-secondary">
          <span className="font-semibold" style={{ color: post.color }}>{post.topic}</span>
          <time dateTime={post.date}>{dateOf(post)}</time>
        </p>
        <h2 className={`mt-1.5 text-white font-bold [text-wrap:balance] ${beside ? "text-[24px] leading-[32px] lg:text-[30px] lg:leading-[40px]" : "text-[24px] leading-[32px]"}`}>
          {/* The link covers the whole text, so there is a lot of room to click. */}
          <PostLink post={post} poster={poster} className="after:absolute after:inset-0 group-hover:underline decoration-2 underline-offset-4">
            {post.title}
          </PostLink>
        </h2>
        <p className="mt-3 text-secondary text-[16px] leading-[27px] [text-wrap:pretty]">{post.summary}</p>
        <p aria-hidden="true" className="mt-4 inline-flex items-center gap-2 text-white text-[16px] font-semibold">
          Read the article
          <FiArrowRight className="w-[18px] h-[18px] transition-transform duration-300 group-hover:translate-x-1.5" />
        </p>
      </div>
    </article>
  );
};

export default PostCard;
