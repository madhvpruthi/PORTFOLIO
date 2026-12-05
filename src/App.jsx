import { useEffect } from "react";
import { profile, record, projects, certificates, experience, skillCategories, skills } from "./data";
import { startEngine } from "./engine";
import Contact from "./Contact";
import SiteHeader from "./SiteHeader";

const GithubIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.1.79-.25.79-.56v-2c-3.2.7-3.87-1.37-3.87-1.37-.52-1.33-1.28-1.68-1.28-1.68-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.18 1.76 1.18 1.03 1.76 2.69 1.25 3.35.96.1-.75.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.28 1.18-3.09-.12-.29-.51-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.18 1.83 1.18 3.09 0 4.42-2.69 5.39-5.26 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
  </svg>
);
const LinkedinIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM3 9.75h4v11H3v-11Zm6.5 0h3.83v1.5h.06c.53-1 1.84-2.06 3.79-2.06 4.05 0 4.8 2.67 4.8 6.13v5.43h-4v-4.81c0-1.15-.02-2.63-1.6-2.63-1.6 0-1.85 1.25-1.85 2.55v4.89h-4v-11Z" />
  </svg>
);
const InstagramIcon = () => (
  <svg className="stroked" viewBox="0 0 24 24" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="3" y="3" width="18" height="18" rx="5" />
    <circle cx="12" cy="12" r="4" />
    <circle cx="17.5" cy="6.5" r="0.6" />
  </svg>
);
const pad = (n) => String(n).padStart(3, "0");

export default function App() {
  useEffect(() => startEngine(), []);

  return (
    <>
      <a className="skip-link" href="#about">Skip to content</a>

      <canvas id="sky-canvas" />
      <div id="sky-fallback" />
      <div className="vignette" />

      {/* Loading screen: just the count and a hairline, over the dark side
          of Earth. The sunrise plays on the canvas behind it. */}
      <div className="preloader" id="preloader">
        <div className="pre-inner">
          <div className="pre-rule"><span id="pre-bar-fill" /></div>
          <span className="pre-count" id="pre-count" aria-label="Loading">00</span>
        </div>
      </div>

      <div className="cursor-dot" id="cursor-dot" />
      <div className="reticle" id="reticle"><i /><i /><i /><i /></div>

      <div className="scroll-rail"><i /></div>

      <SiteHeader />

      <main id="top">
        {/* ============ hero ============ */}
        <section className="hero-pin" id="hero-pin">
          <div className="hero-stage">
            <div className="hero-inner">
              {profile.tag && <div className="hero-tag"><i />{profile.tag}</div>}

              <div className="hero-name-wrap" id="hero-name-wrap">
                {/* the satellite's path, drawn as a faint dotted ellipse */}
                <svg className="name-orbit" aria-hidden="true">
                  <ellipse cx="50%" cy="50%" rx="56%" ry="62%" />
                </svg>

                <h1 className="hero-name" id="hero-name" aria-label={profile.name}>
                  {profile.name.split("").map((c, i, all) =>
                    c === " " ? (
                      <span key={i} className="sp" aria-hidden="true"> </span>
                    ) : (
                      <span
                        key={i}
                        className={`ch ${i > all.indexOf(" ") && all.indexOf(" ") > 0 ? "it" : ""}`}
                        aria-hidden="true"
                        style={{ transitionDelay: `${(i * 0.045).toFixed(3)}s` }}
                      >
                        <span className="lt">{c}</span>
                      </span>
                    )
                  )}
                </h1>

                <div className="name-sat" id="name-sat" aria-hidden="true">
                  <svg viewBox="0 0 100 60" fill="none">
                    <rect x="2" y="22" width="30" height="16" rx="1.5" fill="#1e3f8f" stroke="#8fcaff" strokeWidth="1.2" />
                    <line x1="12" y1="22" x2="12" y2="38" stroke="#8fcaff" strokeWidth="0.8" />
                    <line x1="22" y1="22" x2="22" y2="38" stroke="#8fcaff" strokeWidth="0.8" />
                    <rect x="68" y="22" width="30" height="16" rx="1.5" fill="#1e3f8f" stroke="#8fcaff" strokeWidth="1.2" />
                    <line x1="78" y1="22" x2="78" y2="38" stroke="#8fcaff" strokeWidth="0.8" />
                    <line x1="88" y1="22" x2="88" y2="38" stroke="#8fcaff" strokeWidth="0.8" />
                    <line x1="32" y1="30" x2="40" y2="30" stroke="#cddffa" strokeWidth="1.6" />
                    <line x1="60" y1="30" x2="68" y2="30" stroke="#cddffa" strokeWidth="1.6" />
                    <rect x="40" y="20" width="20" height="20" rx="2.5" fill="#dbe6f7" stroke="#fff" strokeWidth="1.2" />
                    <rect x="44" y="24" width="12" height="6" rx="1" fill="#3b86ff" />
                    <ellipse cx="50" cy="14" rx="8" ry="4" fill="#eef4ff" stroke="#fff" strokeWidth="1" />
                    <line x1="50" y1="18" x2="50" y2="21" stroke="#fff" strokeWidth="1.4" />
                  </svg>
                </div>
              </div>
              
            </div>
            <div className="hero-meta hero-meta-l"><span className="live-dot" />IND <span id="hero-clock">--:--</span></div>
            <div className="hero-meta hero-meta-r">Android · Web · Systems</div>
            <div className="scroll-cue"><span>Scroll</span><i /></div>
          </div>
        </section>

        {/* ============ about ============ */}
        <section className="section about" id="about">
          <p className="eyebrow reveal">01 / Mission brief</p>
          <h2 className="section-title about-title reveal" data-delay="1">About <em>me</em></h2>
          <p className="about-lead reveal" data-delay="1">
            I build <em>native Android apps</em>, full-stack web platforms and the systems behind them,
            with a focus on fast, offline-first experiences that feel effortless to use.
          </p>

          <div className="record reveal" data-delay="2">
            {record.map((r) => (
              <div className="record-row" key={r.key}>
                <span className="record-key">{r.key}</span>
                <span className="record-sep">:</span>
                <span className="record-val">
                  {r.href ? (
                    <a href={r.href} target={r.href.startsWith("http") ? "_blank" : undefined} rel="noopener noreferrer">{r.val}</a>
                  ) : r.val}
                </span>
              </div>
            ))}
          </div>

          <div className="social-card reveal" data-delay="3">
            <a href={profile.github} target="_blank" rel="noopener noreferrer" aria-label="GitHub"><GithubIcon /></a>
            <a href={profile.linkedin} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn"><LinkedinIcon /></a>
            <a href={profile.instagram} target="_blank" rel="noopener noreferrer" aria-label="Instagram"><InstagramIcon /></a>
          </div>
        </section>

        {/* ============ projects: a system of planets ============ */}
        <section className="section" id="projects">
          <p className="eyebrow reveal">02 / Worlds built</p>
          <h2 className="section-title reveal" data-delay="1">Projects</h2>
          <div className="system">
            {projects.map((p, i) => (
              <a
                key={p.id}
                className="planet-card reveal"
                data-delay={i % 3 || undefined}
                href={p.href}
                target="_blank"
                rel="noopener noreferrer"
                style={{ "--glow": p.glow, "--size": `${p.size}px`, "--fallback": p.fallback }}
              >
                <div className="planet-slot" data-world={p.id} />
                <p className="planet-name">{p.name}</p>
                <div className="planet-info">
                  <span className="planet-drop" /><span className="planet-rule" />
                  <div className="planet-readout">
                    <p className="planet-desc">{p.desc}</p>
                    <div className="planet-tech">{p.tech.map((t) => <span key={t}>{t}</span>)}</div>
                    <span className="planet-cta">{p.cta}</span>
                  </div>
                </div>
              </a>
            ))}
          </div>
        </section>

        {/* ============ certificates: a deep space downlink ============ */}
        <section className="section" id="certificates">
          <p className="eyebrow reveal">03 / Transmissions</p>
          <h2 className="section-title reveal" data-delay="1">Certificates</h2>
          <div className="dsn reveal" data-delay="2">
            <div className="dsn-head">
              <span className="dsn-tag">Deep Space Network</span>
              <span className="dsn-head-rule" />
              <span className="dsn-status"><i className="dsn-led" />Signal lock &middot; {String(certificates.length).padStart(2, "0")} packets</span>
            </div>
            <div className="dsn-list">
              {certificates.map((c, i) => (
                <a className="dsn-row" key={c.name} href={c.href} target="_blank" rel="noopener noreferrer" style={{ "--sig": `${c.sig}%` }}>
                  <span className="dsn-id">TX&#8209;{pad(i + 1)}</span>
                  <span className="dsn-body">
                    <span className="dsn-name">{c.name}</span>
                    <span className="dsn-desc"><span>{c.desc}</span></span>
                  </span>
                  <span className="dsn-wave" aria-hidden="true" />
                  <span className="dsn-meta">
                    <span className="dsn-sig" aria-hidden="true"><i /></span>
                    <span className="dsn-fmt">{c.issuer}</span>
                  </span>
                  <span className="dsn-cta">Downlink <i>&#8594;</i></span>
                </a>
              ))}
            </div>
          </div>
        </section>

        {/* ============ journey: swipeable constellations ============ */}
        <section className="section" id="experience">
          <p className="eyebrow reveal">04 / Milestones</p>
          <h2 className="section-title reveal" data-delay="1">Journey</h2>
          <div className="reveal" data-delay="2">
            <div className="const-stage" id="const-stage" tabIndex={0} role="group"
              aria-label="Constellation of roles. Use left and right arrow keys to change formation.">
              <div className="const-figure" id="const-fig" aria-hidden="true" />
              <svg className="const-svg" aria-hidden="true">
                <g id="const-ties" />
                <g id="const-lines" />
                <g id="const-minor" />
              </svg>
            </div>
            <div className="const-head">
              <button className="const-arrow" id="const-prev" aria-label="Previous constellation">&#8592;</button>
              <div className="const-title">
                <p className="const-name" id="const-name">Orion</p>
                <p className="const-sub" id="const-sub">1 of 5</p>
              </div>
              <button className="const-arrow" id="const-next" aria-label="Next constellation">&#8594;</button>
            </div>
            <div className="const-dots" id="const-dots" />
            {/* phones: the stars carry numbers and the roles are listed here */}
            <ol className="const-legend">
              {experience.map((j, i) => (
                <li key={j.org}>
                  <span className="cl-num">{i + 1}</span>
                  <span className="cl-body">
                    <span className="cl-org">{j.org}</span>
                    <span className="cl-role">{j.role}</span>
                  </span>
                  <span className="cl-when">{j.when}</span>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* ============ skills ============ */}
        <section className="section" id="skills">
          <p className="eyebrow reveal">05 / Instruments</p>
          <h2 className="section-title reveal" data-delay="1">Skills</h2>
          <div className="skills-filters">
            <button className="skills-filter active" data-filter="all">All</button>
            {skillCategories.map((c) => (
              <button key={c.id} className="skills-filter" data-filter={c.id}>
                <span className="filter-dot" style={{ background: c.color }} />{c.label}
              </button>
            ))}
          </div>
          <div className="cloud-stage" id="cloud-stage">
            <div className="cloud-sphere">
              {skills.map((s) => (
                <span key={s.name} className="cloud-tag" data-cat={s.cat} data-weight={s.weight}
                  style={{ color: skillCategories.find((c) => c.id === s.cat).color }}>
                  {s.name}
                </span>
              ))}
            </div>
          </div>
          <p className="cloud-hint">Drag to spin</p>
        </section>
        <Contact />
      </main>
    </>
  );
}
