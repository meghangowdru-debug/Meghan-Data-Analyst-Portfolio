import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight, Check, Copy, Download, Phone, Send } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { asset, profile } from "../data/portfolio";
import { EASE_OUT } from "../lib/motion";
import { GithubIcon, LeetcodeIcon, LinkedinIcon } from "./Icons";
import { Magnetic, Reveal, SplitText } from "./primitives";

type Field = "name" | "email" | "message";
type Errors = Partial<Record<Field, string>>;

function validate(values: Record<Field, string>): Errors {
  const errors: Errors = {};
  if (values.name.trim().length < 2) errors.name = "Please enter your name.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(values.email.trim())) errors.email = "Please enter a valid email address.";
  if (values.message.trim().length < 10) errors.message = "A few more words, please — at least 10 characters.";
  return errors;
}

/**
 * The site is static, so instead of pretending to send mail through a
 * backend the form composes a pre-filled email in the visitor's own mail
 * app — reliable, private, and honest about what happens.
 */
function ContactForm() {
  const [values, setValues] = useState<Record<Field, string>>({ name: "", email: "", message: "" });
  const [errors, setErrors] = useState<Errors>({});
  const [touched, setTouched] = useState<Partial<Record<Field, boolean>>>({});
  const [status, setStatus] = useState<"idle" | "opened">("idle");

  const update = (field: Field, value: string) => {
    const nextValues = { ...values, [field]: value };
    setValues(nextValues);
    if (touched[field]) setErrors(validate(nextValues));
    setStatus("idle");
  };

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const found = validate(values);
    setErrors(found);
    setTouched({ name: true, email: true, message: true });
    const firstInvalid = (Object.keys(found) as Field[])[0];
    if (firstInvalid) {
      event.currentTarget.querySelector<HTMLElement>(`[name="${firstInvalid}"]`)?.focus();
      return;
    }
    const subject = `Portfolio enquiry from ${values.name.trim()}`;
    const body = `${values.message.trim()}\n\n— ${values.name.trim()}\n${values.email.trim()}`;
    window.location.href = `mailto:${profile.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    setStatus("opened");
  };

  const field = (name: Field, label: string, type: "text" | "email" | "textarea", autoComplete?: string) => {
    const error = touched[name] ? errors[name] : undefined;
    const common = {
      id: `contact-${name}`,
      name,
      value: values[name],
      placeholder: " ",
      autoComplete,
      "aria-invalid": Boolean(error),
      "aria-describedby": error ? `contact-${name}-error` : undefined,
      onBlur: () => {
        setTouched((t) => ({ ...t, [name]: true }));
        setErrors(validate(values));
      },
    };
    return (
      <div className={`field${error ? " has-error" : ""}`}>
        <div className="field-control">
        {type === "textarea" ? (
          <textarea {...common} rows={4} onChange={(e) => update(name, e.target.value)} />
        ) : (
          <input {...common} type={type} onChange={(e) => update(name, e.target.value)} />
        )}
        <label htmlFor={`contact-${name}`}>{label}</label>
        <span className="field-line" aria-hidden="true" />
        </div>
        <AnimatePresence>
          {error && (
            <motion.span
              className="field-error"
              id={`contact-${name}-error`}
              role="alert"
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.25 }}
            >
              {error}
            </motion.span>
          )}
        </AnimatePresence>
      </div>
    );
  };

  return (
    <form className="contact-form" onSubmit={submit} noValidate aria-describedby="contact-form-note">
      {field("name", "Your name", "text", "name")}
      {field("email", "Your email", "email", "email")}
      {field("message", "What would you like to talk about?", "textarea")}
      <div className="contact-form-foot">
        <p className="mono" id="contact-form-note">
          Opens a pre-filled draft in your email app.
        </p>
        <Magnetic>
          <button className="btn btn-primary" type="submit">
            <span className="btn-label" data-text="Compose email">Compose email</span>
            <Send aria-hidden="true" />
          </button>
        </Magnetic>
      </div>
      <div className="form-status" aria-live="polite">
        <AnimatePresence>
          {status === "opened" && (
            <motion.p
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.35, ease: EASE_OUT }}
            >
              <Check aria-hidden="true" /> Your email app should now be open with the message ready to send. If nothing opened,
              write to {profile.email}.
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    </form>
  );
}

function CopyEmail() {
  const [copied, setCopied] = useState(false);
  const timer = useRef<number>(0);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const copy = async () => {
    let ok = false;
    try {
      await navigator.clipboard.writeText(profile.email);
      ok = true;
    } catch {
      const input = document.createElement("textarea");
      input.value = profile.email;
      input.setAttribute("readonly", "");
      input.style.position = "fixed";
      input.style.opacity = "0";
      document.body.append(input);
      input.select();
      ok = document.execCommand("copy");
      input.remove();
    }
    setCopied(ok);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopied(false), 2200);
  };

  return (
    <button type="button" className="copy-email" onClick={copy} data-cursor={copied ? "Copied" : "Copy"}>
      <span className="copy-email-address">{profile.email}</span>
      <span className="copy-email-state mono" aria-live="polite">
        {copied ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
        {copied ? "Copied" : "Copy email"}
      </span>
    </button>
  );
}

export default function Contact() {
  const links = [
    { label: "LinkedIn", href: profile.links.linkedin, icon: LinkedinIcon },
    { label: "GitHub", href: profile.links.github, icon: GithubIcon },
    { label: "LeetCode", href: profile.links.leetcode, icon: LeetcodeIcon },
  ];

  return (
    <section className="section contact" id="contact" aria-labelledby="contact-title">
      <div className="contact-glow" aria-hidden="true" />
      <div className="container">
        <div className="section-meta">
          <span className="mono">05</span>
          <motion.span
            className="section-rule"
            initial={{ scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 1.4, ease: EASE_OUT }}
          />
          <span className="mono">Contact</span>
        </div>

        <SplitText
          as="h2"
          id="contact-title"
          className="contact-title"
          text="Let’s build something useful."
          emphasis={["useful"]}
          stagger={0.07}
        />

        <div className="contact-grid">
          <Reveal className="contact-info">
            <p className="contact-lead">
              I’m open to developer roles and collaborations across app, full-stack and AI work. The quickest way to reach me is
              email — I read everything.
            </p>
            <CopyEmail />
            <ul className="contact-links">
              {links.map(({ label, href, icon: Icon }) => (
                <li key={label}>
                  <a href={href} target="_blank" rel="noopener noreferrer">
                    <Icon />
                    <span>{label}</span>
                    <ArrowUpRight aria-hidden="true" />
                    <span className="sr-only">(opens in a new tab)</span>
                  </a>
                </li>
              ))}
              <li>
                <a href={profile.phone.href}>
                  <Phone aria-hidden="true" />
                  <span>{profile.phone.display}</span>
                  <ArrowUpRight aria-hidden="true" />
                </a>
              </li>
              <li>
                <a href={asset(profile.resumeFile)} download="Meghan_Gowda_B_Y_Resume.pdf">
                  <Download aria-hidden="true" />
                  <span>Résumé (PDF)</span>
                  <ArrowUpRight aria-hidden="true" />
                </a>
              </li>
            </ul>
          </Reveal>
          <Reveal delay={0.12}>
            <ContactForm />
          </Reveal>
        </div>
      </div>
    </section>
  );
}
