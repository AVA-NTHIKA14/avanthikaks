"use client";

import { ICON } from "./icon-sizes";

import { useState } from "react";
import { AlertCircle, ArrowRight, CheckCircle2, Github, Linkedin, Mail, MapPin } from "lucide-react";
import { CONTENT } from "../../content/content";
import { emitMascotCue } from "../lib/motion";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface FieldErrors {
  name?: string;
  email?: string;
  message?: string;
}

function displayUrl(url: string) {
  return url.replace(/^https?:\/\/(www\.)?/, "");
}

export default function ContactApp() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState<{ type: "idle" | "success" | "error"; text: string }>({
    type: "idle",
    text: "",
  });

  const validate = (): FieldErrors => {
    const next: FieldErrors = {};
    if (name.trim().length < 2) {
      next.name = "Please enter at least 2 characters for your name.";
    }
    if (!EMAIL_RE.test(email.trim())) {
      next.email = "Please enter a valid email address.";
    }
    if (message.trim().length < 10) {
      next.message = "Please enter at least 10 characters in your message.";
    }
    return next;
  };

  // The contact API takes name, email and message, so the subject is sent as the first line of the message.
  const fullMessage = () => (subject.trim() ? `Subject: ${subject.trim()}\n\n${message.trim()}` : message.trim());

  const buildMailtoUrl = () => {
    const mailSubject = encodeURIComponent(subject.trim() || `Portfolio inquiry from ${name.trim()}`);
    const body = encodeURIComponent(`Name: ${name.trim()}\nEmail: ${email.trim()}\n\n${fullMessage()}`);
    return `mailto:${CONTENT.contact.email}?subject=${mailSubject}&body=${body}`;
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const validationErrors = validate();
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) {
      setStatus({ type: "error", text: "Please fix the highlighted fields before sending." });
      return;
    }

    setSubmitting(true);
    setStatus({ type: "idle", text: "" });

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim(), email: email.trim(), message: fullMessage() }),
      });
      const data = (await response.json()) as { ok?: boolean; mode?: "server" | "mailto"; error?: string };

      if (response.ok && data.ok && data.mode === "server") {
        setStatus({
          type: "success",
          text: `Message sent directly to ${CONTENT.contact.email}. Thank you for reaching out.`,
        });
        setName("");
        setEmail("");
        setSubject("");
        setMessage("");
        setErrors({});
        emitMascotCue({ type: "celebrate" });
        return;
      }

      if (response.ok && data.mode === "mailto") {
        window.location.href = buildMailtoUrl();
        setStatus({ type: "success", text: `Pre-filled email draft ready for ${CONTENT.contact.email}.` });
        emitMascotCue({ type: "celebrate" });
        return;
      }

      setStatus({
        type: "error",
        text: data.error || "Unable to submit form. Opening your email app instead.",
      });
      if (data.mode === "mailto") {
        window.location.href = buildMailtoUrl();
      }
    } catch {
      // The request never reached the server, so report an error and offer the email draft instead.
      setStatus({
        type: "error",
        text: `Couldn't send right now. Opening your email app with a pre-filled message for ${CONTENT.contact.email}.`,
      });
      window.location.href = buildMailtoUrl();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="contact-app">
      <aside className="contact-app__info" aria-label="Contact details">
        <div className="contact-app__card">
          <h2>Let&apos;s connect</h2>
          <p className="contact-app__status">
            <span aria-hidden="true" />
            Available for opportunities
          </p>
          <ul className="contact-app__list">
            <li>
              <span className="contact-app__icon" aria-hidden="true"><Mail size={ICON.md} /></span>
              <div>
                <strong>Email</strong>
                <a href={`mailto:${CONTENT.contact.email}`}>{CONTENT.contact.email}</a>
              </div>
            </li>
            <li>
              <span className="contact-app__icon" aria-hidden="true"><Linkedin size={ICON.md} /></span>
              <div>
                <strong>LinkedIn</strong>
                <a href={CONTENT.contact.linkedin} target="_blank" rel="noreferrer">{displayUrl(CONTENT.contact.linkedin)}</a>
              </div>
            </li>
            <li>
              <span className="contact-app__icon" aria-hidden="true"><Github size={ICON.md} /></span>
              <div>
                <strong>GitHub</strong>
                <a href={CONTENT.contact.github} target="_blank" rel="noreferrer">{displayUrl(CONTENT.contact.github)}</a>
              </div>
            </li>
            <li>
              <span className="contact-app__icon" aria-hidden="true"><MapPin size={ICON.md} /></span>
              <div>
                <strong>Location</strong>
                <span>{CONTENT.contact.location}</span>
              </div>
            </li>
          </ul>
        </div>
      </aside>

      <div className="contact-app__main">
        <form className="contact-app__form" noValidate onSubmit={handleSubmit}>
          <h2>New message</h2>
          <div className="contact-app__row">
            <div className="contact-app__field">
              <label htmlFor="contact-name">Name</label>
              <input
                id="contact-name"
                name="name"
                type="text"
                autoComplete="name"
                value={name}
                onChange={(event) => {
                  setName(event.target.value);
                  if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
                }}
                aria-invalid={Boolean(errors.name)}
                aria-describedby={errors.name ? "contact-name-error" : undefined}
                placeholder="Your name"
              />
              {errors.name && <p id="contact-name-error" className="contact-app__error">{errors.name}</p>}
            </div>
            <div className="contact-app__field">
              <label htmlFor="contact-email">Email</label>
              <input
                id="contact-email"
                name="email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(event) => {
                  setEmail(event.target.value);
                  if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
                }}
                aria-invalid={Boolean(errors.email)}
                aria-describedby={errors.email ? "contact-email-error" : undefined}
                placeholder="you@example.com"
              />
              {errors.email && <p id="contact-email-error" className="contact-app__error">{errors.email}</p>}
            </div>
          </div>
          <div className="contact-app__field">
            <label htmlFor="contact-subject">Subject</label>
            <input
              id="contact-subject"
              name="subject"
              type="text"
              value={subject}
              onChange={(event) => setSubject(event.target.value)}
              placeholder="What’s this about?"
            />
          </div>
          <div className="contact-app__field">
            <label htmlFor="contact-message">Message</label>
            <textarea
              id="contact-message"
              name="message"
              rows={5}
              value={message}
              onChange={(event) => {
                setMessage(event.target.value);
                if (errors.message) setErrors((prev) => ({ ...prev, message: undefined }));
              }}
              aria-invalid={Boolean(errors.message)}
              aria-describedby={errors.message ? "contact-message-error" : undefined}
              placeholder="Write your message..."
            />
            {errors.message && <p id="contact-message-error" className="contact-app__error">{errors.message}</p>}
          </div>

          {status.type !== "idle" && (
            <div
              role="status"
              aria-live="polite"
              className={`contact-app__status-box contact-app__status-box--${status.type}`}
            >
              {status.type === "success" ? (
                <CheckCircle2 size={ICON.md} aria-hidden="true" />
              ) : (
                <AlertCircle size={ICON.md} aria-hidden="true" />
              )}
              <span>{status.text}</span>
            </div>
          )}

          <button type="submit" className="contact-app__submit" disabled={submitting}>
            {submitting ? "Sending..." : "Send message"} <ArrowRight size={ICON.sm} aria-hidden="true" />
          </button>
        </form>
      </div>
    </div>
  );
}
