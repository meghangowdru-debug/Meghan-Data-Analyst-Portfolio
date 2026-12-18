import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, ArrowUpRight, Send, X } from "lucide-react";
import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { answer, starterSuggestions, type Reply } from "../lib/assistant";
import { EASE_OUT, prefersReducedMotion, scrollToTarget } from "../lib/motion";

/** Playful nudges the robot cycles through until the visitor opens the chat. */
const TAUNTS: [string, string][] = [
  ["Want to know about Meghan?", "Ask me!"],
  ["Psst… don’t scroll past me.", "Ask me anything!"],
  ["Bet you haven’t seen Meghan’s projects yet.", "Ask me!"],
  ["Still scrolling? I could just tell you.", "Try me!"],
  ["I know all about Meghan’s skills.", "Go on, ask!"],
  ["Curious what Meghan builds?", "Ask me!"],
];

type Message = { id: number; from: "bot"; reply: Reply } | { id: number; from: "user"; text: string };

/** The assistant's mascot: a glossy floating robot whose head and body bob separately. */
export function RobotIcon({ className }: { className?: string }) {
  const id = useId().replace(/:/g, "");
  return (
    <svg className={className} viewBox="0 0 72 84" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={`${id}-shell`} x1="0.2" y1="0" x2="0.8" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.45" stopColor="#fff1e4" />
          <stop offset="1" stopColor="#ffb468" />
        </linearGradient>
        <linearGradient id={`${id}-body`} x1="0.2" y1="0" x2="0.8" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.5" stopColor="#ffe6cf" />
          <stop offset="1" stopColor="#ffa149" />
        </linearGradient>
        <linearGradient id={`${id}-visor`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2a2f45" />
          <stop offset="1" stopColor="#0c0f1c" />
        </linearGradient>
        <linearGradient id={`${id}-ear`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffc06b" />
          <stop offset="1" stopColor="#ff6a00" />
        </linearGradient>
      </defs>

      <g className="bot-body">
        <rect x="21" y="52" width="30" height="28" rx="14" fill={`url(#${id}-body)`} />
        <ellipse cx="29" cy="59" rx="5" ry="3.2" fill="#ffffff" opacity="0.8" />
      </g>

      <g className="bot-head">
        <rect x="2" y="13" width="8.5" height="20" rx="4.25" fill={`url(#${id}-ear)`} />
        <rect x="4" y="16" width="3" height="10" rx="1.5" fill="#ffffff" opacity="0.55" />
        <rect x="61.5" y="13" width="8.5" height="20" rx="4.25" fill={`url(#${id}-ear)`} />
        <rect x="63.5" y="16" width="3" height="10" rx="1.5" fill="#ffffff" opacity="0.55" />
        <rect x="8" y="2" width="56" height="44" rx="19" fill={`url(#${id}-shell)`} />
        <rect x="14" y="12" width="44" height="22" rx="11" fill={`url(#${id}-visor)`} stroke="#ff8a1a" strokeOpacity="0.35" strokeWidth="1.2" />
        <g className="bot-eyes">
          <g className="bot-pupils">
            <ellipse cx="28" cy="23" rx="3.4" ry="4.4" fill="#ffffff" />
            <ellipse cx="44" cy="23" rx="3.4" ry="4.4" fill="#ffffff" />
          </g>
        </g>
        <ellipse cx="22" cy="7.5" rx="7" ry="2.2" fill="#ffffff" opacity="0.9" />
      </g>
    </svg>
  );
}

function BotMessage({ reply, onNavigate }: { reply: Reply; onNavigate: (id: string) => void }) {
  return (
    <div className="ai-msg ai-msg--bot">
      <p>{reply.text}</p>
      {reply.bullets && (
        <ul>
          {reply.bullets.map((bullet) => (
            <li key={bullet}>{bullet}</li>
          ))}
        </ul>
      )}
      {(reply.links?.length || reply.section) && (
        <div className="ai-actions">
          {reply.links?.map((link) => (
            <a
              key={link.href}
              href={link.href}
              {...(link.download
                ? { download: link.download }
                : link.href.startsWith("mailto:")
                  ? {}
                  : { target: "_blank", rel: "noopener noreferrer" })}
            >
              {link.label} <ArrowUpRight aria-hidden="true" />
            </a>
          ))}
          {reply.section && (
            <button type="button" onClick={() => onNavigate(reply.section!.id)}>
              {reply.section.label} <ArrowRight aria-hidden="true" />
            </button>
          )}
        </div>
      )}
    </div>
  );
}

export default function Assistant({ ready }: { ready: boolean }) {
  const [open, setOpen] = useState(false);
  const [hint, setHint] = useState(false);
  const [taunt, setTaunt] = useState(0);
  const [typing, setTyping] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<Message[]>(() => [
    {
      id: 0,
      from: "bot",
      reply: {
        text: "Hi! I’m Meghan’s portfolio assistant. Ask me anything about Meghan’s skills, projects, experience or how to get in touch.",
        suggestions: starterSuggestions,
      },
    },
  ]);
  const nextId = useRef(1);
  const logRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const launcherRef = useRef<HTMLButtonElement>(null);
  const timer = useRef<number | undefined>(undefined);

  // The robot's nudges. On wide screens the label stays and its message changes
  // every few seconds; on small screens each message pops up briefly, then steps
  // aside so it never covers the page for long. Opening the chat ends them.
  useEffect(() => {
    const dismissed = () => sessionStorage.getItem("assistant-hint-dismissed") === "1";
    if (!ready || dismissed()) return;
    const small = window.matchMedia("(max-width: 900px)").matches;
    const timeouts: number[] = [];
    const later = (fn: () => void, ms: number) => timeouts.push(window.setTimeout(fn, ms));
    let cycle: number | undefined;
    let index = 0;
    later(() => {
      setHint(true);
      if (small) later(() => setHint(false), 7000);
      cycle = window.setInterval(
        () => {
          if (dismissed()) return;
          index = (index + 1) % TAUNTS.length;
          setTaunt(index);
          if (small) {
            setHint(true);
            later(() => setHint(false), 6500);
          }
        },
        small ? 20000 : 5500,
      );
    }, 2200);
    return () => {
      timeouts.forEach((t) => window.clearTimeout(t));
      window.clearInterval(cycle);
    };
  }, [ready]);

  const dismissHint = () => {
    setHint(false);
    sessionStorage.setItem("assistant-hint-dismissed", "1");
  };

  useEffect(() => {
    if (!open) return;
    dismissHint();
    const focus = window.setTimeout(() => inputRef.current?.focus(), 250);
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        launcherRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.clearTimeout(focus);
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  // Keep the newest message in view.
  useEffect(() => {
    const log = logRef.current;
    if (log) log.scrollTo({ top: log.scrollHeight, behavior: prefersReducedMotion() ? "auto" : "smooth" });
  }, [messages, typing, open]);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const ask = (question: string) => {
    const text = question.trim();
    if (!text || typing) return;
    setMessages((list) => [...list, { id: nextId.current++, from: "user", text }]);
    setInput("");
    setTyping(true);
    const delay = prefersReducedMotion() ? 150 : 450 + Math.min(text.length * 8, 400);
    timer.current = window.setTimeout(() => {
      setMessages((list) => [...list, { id: nextId.current++, from: "bot", reply: answer(text) }]);
      setTyping(false);
    }, delay);
  };

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    ask(input);
  };

  const navigate = (id: string) => {
    if (window.matchMedia("(max-width: 700px)").matches) setOpen(false);
    scrollToTarget(`#${id}`);
  };

  const last = messages[messages.length - 1];
  const chips = !typing && last.from === "bot" ? last.reply.suggestions : [];

  return (
    <div className="ai">
      <AnimatePresence>
        {open && (
          <motion.section
            id="ai-panel"
            className="ai-panel"
            role="dialog"
            aria-label="Portfolio assistant"
            initial={{ opacity: 0, y: 18, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 14, scale: 0.97 }}
            transition={{ duration: 0.35, ease: EASE_OUT }}
          >
            <header className="ai-head">
              <span className="ai-avatar">
                <RobotIcon />
              </span>
              <span className="ai-title">
                <strong>Ask about Meghan</strong>
                <span>
                  <span className="status-dot" aria-hidden="true" /> Answers from this portfolio
                </span>
              </span>
              <button
                type="button"
                className="ai-close"
                aria-label="Close assistant"
                onClick={() => {
                  setOpen(false);
                  launcherRef.current?.focus();
                }}
              >
                <X aria-hidden="true" />
              </button>
            </header>

            <div className="ai-log" ref={logRef} role="log" aria-live="polite" aria-relevant="additions" data-lenis-prevent>
              {messages.map((message) =>
                message.from === "user" ? (
                  <div className="ai-msg ai-msg--user" key={message.id}>
                    <p>{message.text}</p>
                  </div>
                ) : (
                  <BotMessage key={message.id} reply={message.reply} onNavigate={navigate} />
                ),
              )}
              {typing && (
                <div className="ai-msg ai-msg--bot ai-typing" aria-label="Assistant is typing">
                  <span />
                  <span />
                  <span />
                </div>
              )}
            </div>

            {chips.length > 0 && (
              <div className="ai-chips" aria-label="Suggested questions">
                {chips.map((chip) => (
                  <button type="button" key={chip} onClick={() => ask(chip)}>
                    {chip}
                  </button>
                ))}
              </div>
            )}

            <form className="ai-form" onSubmit={onSubmit}>
              <label className="sr-only" htmlFor="ai-input">
                Ask a question about Meghan
              </label>
              <input
                id="ai-input"
                ref={inputRef}
                value={input}
                onChange={(event) => setInput(event.target.value)}
                placeholder="Ask about skills, projects, experience…"
                autoComplete="off"
                maxLength={200}
              />
              <button type="submit" aria-label="Send question" disabled={!input.trim() || typing}>
                <Send aria-hidden="true" />
              </button>
            </form>
          </motion.section>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {hint && !open && (
          <motion.div
            className="ai-hint"
            layout
            initial={{ opacity: 0, x: 12, scale: 0.96 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 12, scale: 0.96 }}
            transition={{ duration: 0.45, ease: EASE_OUT }}
          >
            <button type="button" className="ai-hint-open" onClick={() => setOpen(true)}>
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={taunt}
                  className="ai-hint-text"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.25, ease: EASE_OUT }}
                >
                  {TAUNTS[taunt][0]} <strong>{TAUNTS[taunt][1]}</strong>
                </motion.span>
              </AnimatePresence>
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        ref={launcherRef}
        type="button"
        className={`ai-launcher${open ? " is-open" : ""}`}
        aria-label={open ? "Close portfolio assistant" : "Open portfolio assistant"}
        aria-expanded={open}
        aria-controls="ai-panel"
        onClick={() => setOpen((value) => !value)}
        initial={{ opacity: 0, scale: 0.6 }}
        animate={ready ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.6 }}
        transition={{ duration: 0.6, ease: EASE_OUT, delay: ready ? 1.2 : 0 }}
      >
        <span className="ai-halo" aria-hidden="true" />
        <span className="ai-thinking" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
        <RobotIcon className="ai-robot" />
        <span className="ai-launcher-close" aria-hidden="true">
          <X />
        </span>
      </motion.button>
    </div>
  );
}
