import React from "react";
import { flushSync } from "react-dom";
import { Link, useNavigate } from "react-router-dom";

import { postPath } from "../../constants/posts";

const MORPH = "blog-poster";

// Changes the page and lets the drawing grow into its new place, in browsers that can do that.
export const useMorph = () => {
  const navigate = useNavigate();
  return (event, to, element, options) => {
    const plain = !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey && event.button === 0;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!plain || calm || !document.startViewTransition) return;
    event.preventDefault();
    if (element) element.style.viewTransitionName = MORPH;
    document.startViewTransition(() => flushSync(() => navigate(to, options)));
  };
};

export const morphStyle = { viewTransitionName: MORPH };

const PostLink = ({ post, poster, children, ...props }) => {
  const morph = useMorph();
  const to = postPath(post);
  return (
    <Link to={to} onClick={(event) => morph(event, to, poster?.current)} {...props}>
      {children}
    </Link>
  );
};

export default PostLink;
