import { useEffect, useState } from "react";
import { profile } from "./data";

const MARQUEE_COPIES = 4;

export default function Contact() {
  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState("idle"); // idle | sending | sent | error

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    document.body.classList.add("modal-open");
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.classList.remove("modal-open");
    };
  }, [open]);

  async function onSubmit(e) {
    e.preventDefault();
    const form = e.currentTarget;
    const key = import.meta.env.VITE_WEB3FORMS_KEY;
    // no form key configured: fall back to the visitor's mail app
    if (!key) {
      const body = `${form.message.value}\n\n— ${form.name.value} (${form.email.value})`;
      window.location.href = `mailto:${profile.email}?subject=${encodeURIComponent("Hello from your portfolio")}&body=${encodeURIComponent(body)}`;
      return;
    }
    setStatus("sending");
    try {
      const res = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          access_key: key,
          name: form.name.value,
          email: form.email.value,
          message: form.message.value,
        }),
      });
      if (!res.ok) throw new Error(String(res.status));
      setStatus("sent");
      form.reset();
      setTimeout(() => {
        setOpen(false);
        setStatus("idle");
      }, 1800);
    } catch {
      setStatus("error");
      setTimeout(() => setStatus("idle"), 3000);
    }
  }

  const copy = (
    <span className="mq-group" aria-hidden="true">
      {Array.from({ length: MARQUEE_COPIES }, (_, i) => (
        <span key={i} className={`mq-item ${i % 2 ? "mq-outline" : ""}`}>
          {profile.email}
          <i className="mq-star">✦</i>
        </span>
      ))}
    </span>
  );

  return (
    <section className="contact" id="contact">
      <p className="contact-kicker reveal">
        <span className="kicker-rule" />
        Let&apos;s build something extraordinary
        <span className="kicker-rule" />
      </p>

      <a className="marquee reveal" data-delay="1" href={`mailto:${profile.email}`} data-no-lock aria-label={`Email ${profile.email}`}>
        <span className="mq-track">
          {copy}
          {copy}
        </span>
      </a>

      <div className="contact-foot reveal" data-delay="2">
        <button className="contact-cta" onClick={() => setOpen(true)}>
          Start a conversation <span aria-hidden="true">→</span>
        </button>
        <p className="contact-meta">&copy; {new Date().getFullYear()} {profile.name}</p>
      </div>

      {open && (
        <div className="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title" onMouseDown={(e) => e.target === e.currentTarget && setOpen(false)}>
          <div className="modal-card">
            <button className="modal-close" onClick={() => setOpen(false)} aria-label="Close">✕</button>
            <p className="modal-tag">Open channel</p>
            <h3 id="modal-title" className="modal-title">Get in touch</h3>
            <p className="modal-sub">Drop a line and I&apos;ll get back to you as soon as I can.</p>
            <form className="modal-form" onSubmit={onSubmit}>
              <label>
                <span>Name</span>
                <input name="name" required placeholder="Your name" autoComplete="name" />
              </label>
              <label>
                <span>Email</span>
                <input name="email" type="email" required placeholder="you@example.com" autoComplete="email" />
              </label>
              <label>
                <span>Message</span>
                <textarea name="message" required rows={4} placeholder="What's on your mind?" />
              </label>
              <button type="submit" className="modal-send" disabled={status === "sending"}>
                {status === "sending" ? "Transmitting…" : status === "sent" ? "Message sent ✓" : status === "error" ? "Failed, try again" : "Send message"}
              </button>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
