import React, { useRef, useState, Suspense, lazy } from "react";
import { motion } from "framer-motion";
import emailjs from "@emailjs/browser";

import { styles } from "../styles";
import { SectionWrapper } from "../hoc";
import { slideIn } from "../utils/motion";

// three.js is heavy — load the globe as a separate chunk.
const EarthCanvas = lazy(() => import("./canvas/Earth"));

const Contact = () => {
  const formRef = useRef();
  const [form, setForm] = useState({
    name: "",
    email: "",
    message: "",
  });

  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setLoading(true);

    // Send Contact Form Details to Yourself
    emailjs
      .send(
        import.meta.env.VITE_APP_EMAILJS_SERVICE_ID,
        import.meta.env.VITE_APP_EMAILJS_CONTACT_TEMPLATE_ID,
        {
          name: form.name,
          to_name: "Alexander Maiso",
          email: form.email,
          to_email: "alexandermaiso99@gmail.com",
          message: form.message,
        },
        import.meta.env.VITE_APP_EMAILJS_PUBLIC_KEY
      )
      .then(
        () => {
          // The message has reached me at this point, so confirm it and clear the
          // form right away. The auto-reply is a courtesy: if it fails, the visitor
          // must not be told their message failed, or they'll send it again.
          setLoading(false);
          alert("Thank you. I will get back to you as soon as possible.");
          setForm({ name: "", email: "", message: "" });

          // Send Auto-Reply to the User
          emailjs
            .send(
              import.meta.env.VITE_APP_EMAILJS_SERVICE_ID,
              import.meta.env.VITE_APP_EMAILJS_AUTO_REPLY_TEMPLATE_ID,
              {
                name: form.name,
                to_name: form.name,
                email: form.email,
                message:
                  "Thank you for reaching out! We will get back to you as soon as possible.",
              },
              import.meta.env.VITE_APP_EMAILJS_PUBLIC_KEY
            )
            .catch((error) => console.error("Auto-reply failed:", error));
        },
        (error) => {
          setLoading(false);
          console.error(error);
          alert("Oops, something went wrong with the contact email.");
        }
      );
  };

  return (
    <div className="xl:mt-12 flex xl:flex-row xl:items-center flex-col gap-4 sm:gap-10 overflow-hidden">
      <motion.div
        variants={slideIn("left", "tween", 0.2, 1)}
        className="flex-[0.75] bg-black-100 p-5 sm:p-8 rounded-2xl"
      >
        <p className={styles.sectionSubText}>Get in touch</p>
        <h2
          className={`${styles.sectionHeadText} animate-text bg-gradient-to-r from-teal-500 via-purple-500 to-orange-500 bg-clip-text text-transparent font-black`}
        >
          Contact.
        </h2>

        <form
          ref={formRef}
          onSubmit={handleSubmit}
          className="mt-6 sm:mt-12 flex flex-col gap-5 sm:gap-8"
          aria-label="Contact form"
        >
          <label className="flex flex-col">
            <span className="text-white font-medium mb-2 sm:mb-4">Your Name</span>
            <input
              type="text"
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="What's your name?"
              autoComplete="name"
              required
              className="bg-tertiary py-3 px-4 sm:py-4 sm:px-6 placeholder:text-secondary text-white rounded-lg outline-none border-none font-medium focus-visible:ring-2 focus-visible:ring-teal-400"
            />
          </label>
          <label className="flex flex-col">
            <span className="text-white font-medium mb-2 sm:mb-4">Your Email</span>
            <input
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              placeholder="What's your email address?"
              autoComplete="email"
              required
              className="bg-tertiary py-3 px-4 sm:py-4 sm:px-6 placeholder:text-secondary text-white rounded-lg outline-none border-none font-medium focus-visible:ring-2 focus-visible:ring-teal-400"
            />
          </label>
          <label className="flex flex-col">
            <span className="text-white font-medium mb-2 sm:mb-4">Your Message</span>
            <textarea
              rows={4}
              name="message"
              value={form.message}
              onChange={handleChange}
              placeholder="What's your message?"
              required
              className="h-32 sm:h-auto bg-tertiary py-3 px-4 sm:py-4 sm:px-6 placeholder:text-secondary text-white rounded-lg outline-none border-none font-medium focus-visible:ring-2 focus-visible:ring-teal-400"
            />
          </label>

          <button
            type="submit"
            disabled={loading}
            aria-busy={loading}
            className="bg-teal-400 hover:bg-teal-300 py-3 px-8 rounded-lg outline-none w-fit text-primary font-semibold transition-colors disabled:opacity-60 disabled:cursor-not-allowed focus-visible:ring-2 focus-visible:ring-teal-400"
          >
            {loading ? "Sending..." : "Send"}
          </button>
        </form>
      </motion.div>

      <motion.div
        variants={slideIn("right", "tween", 0.2, 1)}
        className="earth-box xl:flex-1 xl:h-[620px] md:h-[550px] h-[300px]"
      >
        <Suspense fallback={null}>
          <EarthCanvas />
        </Suspense>
      </motion.div>
    </div>
  );
};

export default SectionWrapper(Contact, "contact");
