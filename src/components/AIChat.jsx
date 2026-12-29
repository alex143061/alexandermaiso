import React, { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FiX, FiSend, FiTrash2 } from "react-icons/fi";
import { logo_white } from "../assets";

const INITIAL_MESSAGE = {
  role: "assistant",
  text: "Hey! I'm Alex's AI assistant. Ask me anything about his projects, skills, or just chat with me!",
  time: new Date(),
};

const SUGGESTIONS = [
  { label: "🚀 Projects", query: "What have you built lately?" },
  { label: "⚡ Skills", query: "What's in your tech stack?" },
  { label: "💼 Career", query: "Tell me about your work experience." },
  { label: "📬 Contact", query: "How do I hire you?" },
];

const MAX_HISTORY = 10;
const API_ENDPOINT = "/api/chat";

const AIChat = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([INITIAL_MESSAGE]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [suggestionsVisible, setSuggestionsVisible] = useState(true);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);
  const chatPanelRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    if (!isOpen) return undefined;

    const handleOutsidePointer = (event) => {
      if (!chatPanelRef.current?.contains(event.target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener("pointerdown", handleOutsidePointer);
    return () => document.removeEventListener("pointerdown", handleOutsidePointer);
  }, [isOpen]);

  const addMessage = (role, text) => {
    setMessages((prev) => [...prev, { role, text, time: new Date() }]);
  };

  const handleSuggestion = (query) => {
    setSuggestionsVisible(false);
    inputRef.current?.focus();
    handleSend(undefined, query);
  };

  const handleSend = async (e, submittedText = input) => {
    if (e?.preventDefault) e.preventDefault();
    const text = submittedText.trim();
    if (!text || loading) return;

    setInput("");
    if (inputRef.current) inputRef.current.style.height = "";
    setSuggestionsVisible(false);
    setError(null);
    addMessage("user", text);
    setLoading(true);

    try {
      const history = messages
        .slice(1)
        .slice(-MAX_HISTORY)
        .map((m) => ({
          role: m.role,
          parts: [{ text: m.text }],
        }))
        .filter((h) => h.role !== "system");

      const response = await fetch(API_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text, history }),
      });

      // A timeout or platform error can come back as an HTML page; don't show
      // visitors a JSON parse error ("Unexpected token '<'…") in that case.
      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(data.error || "The assistant is unavailable right now. Please try again.");
      }
      if (data.error) {
        throw new Error(data.error);
      }

      addMessage("assistant", data.reply || "I'm not sure how to respond to that. 🌠");
    } catch (err) {
      console.error("Chat error:", err);
      setError(
        err instanceof TypeError
          ? "Couldn't reach the assistant. Check your connection and try again."
          : err.message || "Failed to connect. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const clearChat = () => {
    setMessages([INITIAL_MESSAGE]);
    setError(null);
    setSuggestionsVisible(true);
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleInputChange = (e) => {
    setInput(e.target.value);
    e.target.style.height = "auto";
    e.target.style.height = `${Math.min(e.target.scrollHeight, 128)}px`;
  };

  return (
    <>
      {!isOpen && (
        <motion.button
          whileHover={{ y: -3, scale: 1.03 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setIsOpen(true)}
          aria-label="Chat with Alex's AI assistant"
          className="fixed bottom-4 right-4 z-[1000] flex h-14 w-14 md:h-16 md:w-16 items-center justify-center rounded-full border border-white/20 bg-[#10131d]/95 shadow-[0_12px_40px_rgba(0,0,0,0.45)] backdrop-blur-xl transition-colors hover:border-purple-300/60 hover:bg-[#171a27] focus:outline-none focus:ring-2 focus:ring-teal-400 touch-manipulation md:bottom-6 md:right-6"
        >
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -inset-1 md:-inset-3 z-0 rounded-full animate-chat-ripple"
          />
          <span className="relative z-10 flex h-11 w-11 md:h-12 md:w-12 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-teal-400 via-purple-500 to-orange-400 p-[2px]"          >
            <span className="flex h-full w-full items-center justify-center rounded-full bg-[#11131c]">
              <img src={logo_white} alt="" className="h-8 w-8 object-contain" />
            </span>
          </span>
        </motion.button>
      )}

      <AnimatePresence>
        {isOpen && (
          <motion.div
            ref={chatPanelRef}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="fixed bottom-4 left-4 right-4 z-[1000] flex h-[min(82dvh,48rem)] max-h-[calc(100dvh-2rem)] w-auto max-w-md flex-col overflow-hidden rounded-3xl border border-white/15 bg-[#0c1323]/35 shadow-2xl backdrop-blur-md md:bottom-6 md:left-auto md:right-6 md:h-[min(70dvh,48rem)] md:max-h-[calc(100dvh-3rem)] md:w-[min(26rem,calc(100vw-3rem))]"
          >
            <div className="flex shrink-0 items-center gap-3 rounded-t-3xl border-b border-white/10 bg-[#0c1323]/45 p-4 shadow-xl backdrop-blur-md md:p-5">
              <div className="w-10 h-10 rounded-full bg-white/15 flex items-center justify-center">
                <img src={logo_white} alt="Alexander Maiso" className="w-8 h-8 object-contain" />
              </div>
              <div className="flex-1">
                <h3 className="text-white font-semibold text-sm leading-tight">Alex's AI Assistant</h3>
                <p className="text-teal-100 text-xs opacity-90">Curious? Ask me anything!</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={clearChat}
                  aria-label="Clear chat"
                  className="w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center text-white transition"
                >
                  <FiTrash2 size={16} />
                </button>
                <button
                  onClick={() => setIsOpen(false)}
                  aria-label="Close chat"
                  className="w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center text-white transition"
                >
                  <FiX size={16} />
                </button>
              </div>
            </div>

            <div className="min-h-0 flex-1 space-y-3 overflow-y-auto bg-transparent p-3 md:space-y-4 md:p-4" aria-label="Conversation">
              <AnimatePresence mode="wait">
                {messages.map((msg, idx) => (
                  <motion.div
                    key={idx}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className={`w-fit max-w-[88%] break-words [overflow-wrap:anywhere] ${msg.role === "user" ? "ml-auto" : "mr-auto"}`}
                  >
                    <div
                      className={`w-fit max-w-full whitespace-pre-wrap break-words rounded-2xl p-3 text-left [overflow-wrap:anywhere] ${msg.role === "user" ? "bg-teal-500 text-white rounded-tr-none" : "bg-white/5 text-white rounded-tl-none border border-white/10"}`}
                    >
                      {msg.text}
                    </div>
                    <span className={`mt-1 block text-xs ${msg.role === "user" ? "text-right text-teal-400" : "text-white/50"}`}>
                      {new Date(msg.time).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                    </span>
                  </motion.div>
                ))}
                {loading && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="mr-auto text-left max-w-[85%]"
                  >
                    <div className="inline-block p-3 rounded-2xl bg-white/5 text-white rounded-tl-none border border-white/10">
                      <span className="flex gap-1">
                        <span className="w-1.5 h-1.5 bg-teal-400 rounded-full animate-pulse"></span>
                        <span className="w-1.5 h-1.5 bg-purple-400 rounded-full animate-pulse" style={{ animationDelay: "0.2s" }}></span>
                        <span className="w-1.5 h-1.5 bg-orange-400 rounded-full animate-pulse" style={{ animationDelay: "0.4s" }}></span>
                      </span>
                    </div>
                  </motion.div>
                )}
                {error && (
                  <div className="mr-auto text-left max-w-[85%]">
                    <div className="inline-block p-3 rounded-2xl bg-rose-500/20 text-rose-200 border border-rose-400/50 rounded-tl-none">
                      {error}
                    </div>
                  </div>
                )}
                <span ref={messagesEndRef} />
              </AnimatePresence>
            </div>

            {suggestionsVisible && (
              <div className="shrink-0 space-y-2 border-t border-white/10 bg-[#0c1323]/20 p-2 backdrop-blur-sm md:p-3">
                <p className="text-xs text-white/50 uppercase tracking-wider font-medium px-2">Try asking:</p>
                <div className="flex flex-wrap gap-2 px-2">
                  {SUGGESTIONS.map((s, idx) => (
                    <button
                      key={idx}
                      onClick={() => handleSuggestion(s.query)}
                      className="px-3 py-2 rounded-full bg-white/5 hover:bg-white/10 text-white text-xs border border-white/10 transition"
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="shrink-0 border-t border-white/10 bg-[#0c1323]/30 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-md md:p-4">
              <form onSubmit={handleSend} className="flex min-w-0 items-end gap-2">
                <textarea
                  ref={inputRef}
                  rows={1}
                  value={input}
                  onChange={handleInputChange}
                  onKeyDown={handleKeyDown}
                  placeholder="Type a message…"
                  disabled={loading}
                  className="min-h-12 max-h-32 min-w-0 flex-1 resize-none overflow-y-auto rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-base leading-6 text-white placeholder-white/40 transition focus:outline-none focus:ring-2 focus:ring-teal-400"
                  aria-label="Your message"
                />
                <button
                  type="submit"
                  disabled={loading || !input.trim()}
                  className="flex h-12 w-12 min-w-[3rem] shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-teal-500 to-purple-500 text-white transition hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-teal-400 disabled:cursor-not-allowed disabled:opacity-50"
                  aria-label="Send message"
                >
                  <FiSend className="shrink-0" size={20} />
                </button>
              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default AIChat;