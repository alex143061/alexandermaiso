import React, { useState } from "react";
import { useReducedMotion } from "framer-motion";
import { FiArrowLeft } from "react-icons/fi";
import { Link } from "react-router-dom";

import { alexa } from "../../assets";
import { certificates } from "../../constants/certificates";
import { dateOf, postPath, posts } from "../../constants/posts";
import { projectId, projects } from "../../constants/projects";
import { useJsonLd } from "../../hooks/useJsonLd";
import { SITE_URL, usePageMeta } from "../../hooks/usePageMeta";
import ProjectSlideshow from "../ProjectSlideshow";
import PauseButton from "./PauseButton";
import PostCard from "./PostCard";
import Poster from "./Poster";
import { morphStyle, useMorph } from "./PostLink";

// The most important piece of the text gets a marker in the color of the article.
const Marked = ({ text, post }) => {
  const at = text.indexOf(post.mark);
  if (at < 0) return text;
  return (
    <>
      {text.slice(0, at)}
      <mark className="px-1.5 py-0.5 rounded-[4px] font-semibold text-primary box-decoration-clone" style={{ background: post.color }}>
        {post.mark}
      </mark>
      {text.slice(at + post.mark.length)}
    </>
  );
};

const Work = ({ to, image, name, about }) => (
  <li>
    <Link to={to} className="group flex items-center gap-4">
      <img src={image} alt="" className="w-[104px] h-[65px] shrink-0 rounded-lg object-cover bg-white/5" loading="lazy" decoding="async" width="104" height="65" />
      <span>
        <span className="block text-white text-[16px] leading-[23px] font-semibold group-hover:underline underline-offset-4">{name}</span>
        <span className="block mt-0.5 text-secondary text-[14px] leading-[21px]">{about}</span>
      </span>
    </Link>
  </li>
);

const Article = ({ post, author }) => {
  const [playing, setPlaying] = useState(true);
  const [controls, setControls] = useState(null);
  const [slide, setSlide] = useState(0);
  const reducedMotion = useReducedMotion();
  const morph = useMorph();
  const path = postPath(post);
  const place = posts.indexOf(post);
  const others = [1, 2].map((step) => posts[(place + step) % posts.length]);
  const work = projects.filter(({ name }) => post.projects?.includes(name));
  const papers = certificates.filter(({ title }) => post.certificates?.includes(title));
  // An article about one project shows its pictures.
  const pictures = post.gallery && work[0]?.gallery;

  usePageMeta({ title: `${post.title} | Alexander Maiso`, description: post.summary, path, type: "article" });
  useJsonLd({
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    datePublished: post.date,
    description: post.summary,
    articleSection: post.topic,
    author,
    publisher: author,
    mainEntityOfPage: { "@type": "WebPage", "@id": `${SITE_URL}${path}` },
  });

  // The list opens at the drawing of this article again.
  const back = { state: { from: post.slug } };

  return (
    <div className="max-w-7xl mx-auto sm:px-16 px-6 sm:pt-4">
      <article>
        <Link
          to="/blog"
          {...back}
          onClick={(event) => morph(event, "/blog", null, back)}
          className="group inline-flex items-center gap-2 h-11 text-secondary hover:text-white text-[16px] font-medium transition-colors"
        >
          <FiArrowLeft aria-hidden="true" className="w-[18px] h-[18px] transition-transform duration-300 group-hover:-translate-x-1.5" />
          All articles
        </Link>

        <header className="mt-4 sm:mt-6">
          <p className="flex flex-wrap gap-x-4 text-[16px] leading-[26px] text-secondary">
            <span className="font-semibold" style={{ color: post.color }}>{post.topic}</span>
            <time dateTime={post.date}>{dateOf(post)}</time>
          </p>
          <h1 className="mt-3 max-w-[20em] [text-wrap:balance] text-white font-black text-[32px] leading-[40px] sm:text-[46px] sm:leading-[56px] lg:text-[54px] lg:leading-[64px]">
            {post.title}
          </h1>
        </header>

        <div className="mt-8 sm:mt-10" style={morphStyle}>
          <Poster post={post} playing={playing} large controls={controls} className="aspect-square sm:aspect-auto sm:h-[460px] lg:h-[540px]" />
        </div>
        <div className="mt-4 flex flex-col sm:flex-row justify-between gap-x-10 gap-y-4">
          <p className="text-secondary text-[15px] leading-[24px] max-w-[46em] [text-wrap:pretty]">{post.note}</p>
          {!reducedMotion && <PauseButton playing={playing} onChange={setPlaying} />}
        </div>
        <div ref={setControls} className="mt-5 empty:hidden" />

        <div className="mt-12 sm:mt-16 grid lg:grid-cols-12 gap-x-8 gap-y-14">
          <div className="lg:col-span-7">
            <div className="space-y-7 [text-wrap:pretty] text-white-100/90 text-[17px] leading-[31px] sm:text-[19px] sm:leading-[35px]">
              {post.content.split("\n\n").map((text) => (
                <p key={text}><Marked text={text} post={post} /></p>
              ))}
            </div>
            {pictures && (
              <section className="mt-14" aria-label={`Pictures of ${work[0].name}`}>
                <h2 className="mb-5 text-white font-bold text-[26px] leading-[34px]">The real device</h2>
                <ProjectSlideshow images={pictures} index={slide} onIndexChange={setSlide} />
              </section>
            )}
          </div>

          <aside className="lg:col-span-4 lg:col-start-9 space-y-12 lg:sticky lg:top-28 self-start">
            {work.length + papers.length > 0 && (
              <section>
                <h2 className="text-white font-bold text-[20px] leading-[28px]">From my own work</h2>
                <ul className="mt-5 space-y-5">
                  {work.map((project) => (
                    <Work key={project.name} to={`/#${projectId(project)}`} image={project.gallery[0].thumb ?? project.gallery[0].src} name={project.name} about={project.type} />
                  ))}
                  {papers.map((paper) => (
                    <Work key={paper.title} to="/#certifications" image={paper.picture.thumb} name={paper.title} about={paper.issuer} />
                  ))}
                </ul>
              </section>
            )}
            <section>
              <div className="flex items-center gap-4">
                <img src={alexa} alt="" className="w-[72px] h-[72px] shrink-0 rounded-xl object-cover object-top" loading="lazy" decoding="async" width="72" height="72" />
                <p className="text-secondary text-[15px] leading-[23px]">
                  <span className="block text-white font-bold text-[18px] leading-[26px]">Alexander Maiso</span>
                  IoT engineer, full-stack and CMS developer, Philippines
                </p>
              </div>
              <div className="mt-5 flex flex-wrap gap-3">
                <Link to="/#contact" className="px-5 h-11 inline-flex items-center rounded-lg bg-teal-400 hover:bg-teal-300 text-primary text-[15px] font-semibold transition-colors">
                  Contact me
                </Link>
                <Link to="/#projects" className="px-5 h-11 inline-flex items-center rounded-lg bg-white/10 hover:bg-white/20 text-white text-[15px] transition-colors">
                  See my projects
                </Link>
              </div>
            </section>
          </aside>
        </div>
      </article>

      <section className="mt-20 sm:mt-28">
        <h2 className="text-white font-black text-[30px] leading-[38px] sm:text-[40px] sm:leading-[50px]">Next articles</h2>
        <div className="mt-8 grid md:grid-cols-2 gap-x-8 gap-y-14">
          {others.map((other) => (
            <PostCard key={other.slug} post={other} playing={playing} posterClass="aspect-square sm:aspect-[16/10] md:aspect-[5/4]" />
          ))}
        </div>
      </section>
    </div>
  );
};

export default Article;
