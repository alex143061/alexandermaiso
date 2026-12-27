import React, { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { Navigate, useLocation, useNavigationType, useParams } from "react-router-dom";

import { StarsCanvas } from "../components/canvas";
import { Footer } from "../components";
import Article from "../components/blog/Article";
import PauseButton from "../components/blog/PauseButton";
import PostCard from "../components/blog/PostCard";
import { postPath, posts } from "../constants/posts";
import { useJsonLd } from "../hooks/useJsonLd";
import { SITE_URL, usePageMeta } from "../hooks/usePageMeta";
import { styles } from "../styles";
import { slugify } from "../utils/slugify";

// Sizes of the drawings on the page, in order. With more than six articles they start again.
const SMALL = "aspect-square sm:aspect-[16/10] md:aspect-square lg:aspect-auto lg:h-[440px]";
const WIDE = "aspect-square sm:aspect-[16/10] lg:aspect-auto lg:h-[500px]";
const LAYOUT = [
  { className: "md:col-span-2 lg:col-span-12", posterClass: WIDE, beside: "right" },
  { className: "lg:col-span-5", posterClass: SMALL },
  { className: "lg:col-span-7", posterClass: SMALL },
  { className: "lg:col-span-7", posterClass: SMALL },
  { className: "lg:col-span-5", posterClass: SMALL },
  { className: "md:col-span-2 lg:col-span-12", posterClass: WIDE, beside: "left" },
];

const AUTHOR = { "@type": "Person", name: "Alexander Maiso", url: `${SITE_URL}/` };

// Where the visitor was in the list, to go back to the same place.
let lastScroll = 0;

const BlogIndex = () => {
  const [playing, setPlaying] = useState(true);
  const reducedMotion = useReducedMotion();
  const { state } = useLocation();
  const cameBack = useNavigationType() === "POP";

  usePageMeta({
    title: "Blog | Alexander Maiso (Alex): IoT, Cybersecurity, Robotics & Gaming",
    description:
      "Articles by Alexander Maiso on ROADWATCH, the Internet of Things, cybersecurity, robotics and Dota 2, each with a drawing you can play with.",
    path: "/blog",
  });
  useJsonLd({
    "@context": "https://schema.org",
    "@type": "Blog",
    name: "Alexander Maiso (Alex): Blog",
    url: `${SITE_URL}/blog`,
    author: AUTHOR,
    blogPost: posts.map((post) => ({
      "@type": "BlogPosting",
      headline: post.title,
      datePublished: post.date,
      description: post.summary,
      url: `${SITE_URL}${postPath(post)}`,
      author: AUTHOR,
    })),
  });

  // The page scrolls inside #root. Every new page starts at the top, except this one: whoever
  // closes an article lands where they left.
  useEffect(() => {
    const root = document.getElementById("root");
    const goBack = () => {
      const poster = state?.from && document.querySelector(`[data-post="${state.from}"]`);
      if (cameBack && lastScroll) root.scrollTo({ top: lastScroll, behavior: "instant" });
      else if (poster) poster.scrollIntoView({ block: "center", behavior: "instant" });
    };
    goBack();
    const frame = requestAnimationFrame(goBack);
    const remember = () => {
      lastScroll = root.scrollTop;
    };
    root?.addEventListener("scroll", remember, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      root?.removeEventListener("scroll", remember);
    };
  }, []);

  return (
    <div className="max-w-7xl mx-auto sm:px-16 px-6 sm:pt-8">
      <header>
        <p className={styles.sectionSubText}>What I write about</p>
        <h1
          className={`${styles.sectionHeadText} animate-text bg-gradient-to-r from-teal-500 via-purple-500 to-orange-500 bg-clip-text text-transparent font-black`}
        >
          Blog.
        </h1>
        <div className="mt-3 flex flex-col sm:flex-row sm:items-end justify-between gap-x-10 gap-y-5">
          <p className="text-secondary text-[17px] leading-[30px] max-w-[40em] [text-wrap:pretty]">
            Hardware I build, security I study, and Dota 2, the game of my life. The drawings move by themselves, and you can play with every one of them.
          </p>
          {!reducedMotion && <PauseButton playing={playing} onChange={setPlaying} />}
        </div>
      </header>

      <div className="mt-10 sm:mt-12 grid md:grid-cols-2 lg:grid-cols-12 gap-x-8 gap-y-14 lg:gap-y-20">
        {posts.map((post, i) => (
          <PostCard key={post.slug} post={post} playing={playing} morph={state?.from === post.slug} {...LAYOUT[i % LAYOUT.length]} />
        ))}
      </div>
    </div>
  );
};

// /blog is the list, /blog/roadwatch is one article.
const Blog = () => {
  const { slug } = useParams();
  const { hash } = useLocation();
  const post = posts.find((item) => item.slug === slug);
  const main = useRef(null);
  const opened = useRef(slug);
  // Links from before the articles had their own page, such as /blog#roadwatch.
  const old = hash.slice(1);
  const moved = !slug && old && posts.find((item) => item.slug === old || slugify(item.title).startsWith(old));

  // Whoever uses a keyboard or a screen reader goes on at the start of the page that opened.
  useEffect(() => {
    if (opened.current === slug) return;
    opened.current = slug;
    main.current?.focus({ preventScroll: true });
  }, [slug]);

  if (moved) return <Navigate to={postPath(moved)} replace />;
  if (slug && !post) return <Navigate to="/blog" replace />;

  return (
    <div className="relative w-full min-h-screen text-white">
      <div className="fixed inset-0 z-[-1] bg-primary">
        <StarsCanvas fixed />
      </div>
      <main ref={main} id="main-content" tabIndex={-1} className="outline-none">
        {post ? <Article key={post.slug} post={post} author={AUTHOR} /> : <BlogIndex />}
      </main>
      <Footer />
    </div>
  );
};

export default Blog;
