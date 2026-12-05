import { useEffect, useState } from "react";
import { profile } from "./data";

const NAV = [
  ["about", "About"],
  ["projects", "Projects"],
  ["certificates", "Certificates"],
  ["experience", "Journey"],
  ["skills", "Skills"],
  ["contact", "Contact"],
];

/* Own component so opening the phone menu re-renders only the header,
   never the engine-driven page below it. */
export default function SiteHeader() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    document.body.classList.toggle("menu-open", open);
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header className="site-header">
      <nav className="nav-inner" aria-label="Main">
        <a className="logo" href="#top">{profile.short}</a>
        <ul className="nav-links">
          {NAV.map(([id, label]) => (
            <li key={id}><a href={`#${id}`} data-nav={id}>{label}</a></li>
          ))}
        </ul>
        <button
          className={`menu-btn ${open ? "is-open" : ""}`}
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen((o) => !o)}
        >
          <i /><i />
        </button>
      </nav>

      <div className={`mobile-menu ${open ? "is-open" : ""}`} id="mobile-menu" aria-hidden={!open}>
        <ul>
          {NAV.map(([id, label], i) => (
            <li key={id} style={{ transitionDelay: open ? `${0.08 + i * 0.05}s` : "0s" }}>
              <a href={`#${id}`} tabIndex={open ? 0 : -1} onClick={() => setOpen(false)}>
                <span className="mm-num">0{i + 1}</span>
                {label}
              </a>
            </li>
          ))}
        </ul>
        <div className="mm-foot">
          <a href={profile.github} target="_blank" rel="noopener noreferrer" tabIndex={open ? 0 : -1}>GitHub</a>
          <a href={profile.linkedin} target="_blank" rel="noopener noreferrer" tabIndex={open ? 0 : -1}>LinkedIn</a>
          <a href={profile.instagram} target="_blank" rel="noopener noreferrer" tabIndex={open ? 0 : -1}>Instagram</a>
        </div>
      </div>
    </header>
  );
}
