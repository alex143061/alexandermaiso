import React from "react";
import { Link, useLocation } from "react-router-dom";
import { StarsCanvas } from "../components/canvas";
import { usePageMeta } from "../hooks/usePageMeta";

const NotFound = () => {
  const { pathname } = useLocation();

  usePageMeta({
    title: "Page not found | Alexander Maiso (Alex)",
    description: "This page does not exist on Alexander Maiso's portfolio.",
    path: pathname,
    noIndex: true,
  });

  return (
    <main className="relative flex min-h-screen w-full items-center justify-center px-6 text-center text-white">
      <div className="fixed inset-0 z-[-1] h-full w-full galaxy-nebula">
        <StarsCanvas fixed />
      </div>

      <div className="max-w-md">
        <p className="text-sm uppercase tracking-wider text-secondary">Error 404</p>
        <h1 className="mt-2 bg-gradient-to-r from-teal-500 via-purple-500 to-orange-500 bg-clip-text text-5xl font-black text-transparent sm:text-6xl">
          Lost in space.
        </h1>
        <p className="mt-4 text-gray-400">
          There's nothing at <span className="break-all text-white">{pathname}</span>. It may have
          moved, or the link may be mistyped.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link
            to="/"
            className="rounded-xl bg-gradient-to-r from-teal-500 via-purple-500 to-orange-500 px-6 py-3 font-bold text-white shadow-lg shadow-teal-500/25 transition-transform hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400"
          >
            Back to home
          </Link>
          <Link
            to="/blog"
            className="rounded-xl border border-white/10 bg-white/5 px-6 py-3 font-semibold text-white transition-colors hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400"
          >
            Read the blog
          </Link>
        </div>
      </div>
    </main>
  );
};

export default NotFound;
