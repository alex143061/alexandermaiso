import React, { Suspense, lazy, useEffect } from "react";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";

import {
  About,
  Contact,
  Experience,
  Feedbacks,
  Hero,
  Tech,
  Works,
  Footer,
  AIChat,
} from "./components";
import CanvasBoundary from "./components/canvas/CanvasBoundary";
import { usePageMeta } from "./hooks/usePageMeta";

// The background star field pulls in three.js — defer it so the critical
// path (nav, hero copy, sections) can paint immediately.
const StarsCanvas = lazy(() => import("./components/canvas/Stars"));

// The line follower robot that drives down the page with the visitor.
const PageRobot = lazy(() => import("./components/canvas/PageRobot"));

// Lazy-load the navbar so it doesn't block the initial render.
const Navbar = lazy(() => import("./components/Navbar"));

// Route-level code splitting: each page becomes its own chunk.
const Login = lazy(() => import("./pages/Login"));
const Register = lazy(() => import("./pages/Register"));
const Dashboard = lazy(() => import("./pages/Dashboard"));
const Blog = lazy(() => import("./pages/blog"));
const NotFound = lazy(() => import("./pages/NotFound"));

// #root (not the window) is the page's scroll container, so the browser never
// resets it between routes: without this, opening the blog from the bottom of
// the home page would land the visitor at the blog's footer.
const ScrollToTop = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    document.getElementById("root")?.scrollTo({ top: 0, behavior: "instant" });
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [pathname]);

  return null;
};

const RouteFallback = () => (
  <div
    className="min-h-screen flex items-center justify-center bg-primary"
    role="status"
    aria-live="polite"
  >
    <span className="canvas-loader" aria-hidden="true" />
    <span className="sr-only">Loading…</span>
  </div>
);

/** The landing page. Kept separate so it can own the home-page meta tags. */
const Home = () => {
  usePageMeta();

  return (
    <main id="main-content" tabIndex={-1}>
      <div className="relative z-0 bg-primary">
        <Suspense fallback={null}>
          <StarsCanvas fixed />
        </Suspense>
        <CanvasBoundary>
          <Suspense fallback={null}>
            <PageRobot />
          </Suspense>
        </CanvasBoundary>
        <div className="relative z-50 bg-no-repeat bg-center">
          <Hero />
        </div>
        <div className="relative z-10">
          <About />
        </div>
        <div className="relative z-10">
          <Experience />
        </div>
        <div className="relative z-10">
          <Tech />
          <Works />
        </div>
        <div className="relative z-10">
          <Feedbacks />
        </div>
        <div className="relative z-10">
          <Contact />
        </div>
        <Footer />
      </div>
    </main>
  );
};

const App = () => {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>
      <Suspense fallback={null}>
        <Navbar />
      </Suspense>

      <Suspense fallback={<RouteFallback />}>
        <Routes>
          {/* Portfolio Route */}
          <Route path="/" element={<Home />} />

          {/* Auth Pages */}
          <Route
            path="/login"
            element={
              <div className="relative z-0 min-h-screen pt-28">
                <Login />
              </div>
            }
          />
          <Route
            path="/register"
            element={
              <div className="relative z-0 min-h-screen pt-28">
                <Register />
              </div>
            }
          />

          {/* Dashboard Route */}
          <Route
            path="/dashboard"
            element={
              <div className="relative z-0 min-h-screen pt-28">
                <Dashboard />
              </div>
            }
          />

          {/* Blog: the list, and one page for every article */}
          {["/blog", "/blog/:slug"].map((path) => (
            <Route
              key={path}
              path={path}
              element={
                <div className="relative z-0 min-h-screen pt-28">
                  <Blog />
                </div>
              }
            />
          ))}

          {/* Any other URL: every path now serves the app (see vercel.json), so
              unknown ones need a real "not found" page instead of a blank screen. */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
      <AIChat />
    </BrowserRouter>
  );
};

export default App;
