// ============================================================
// PortfolioGenie — About section
// Owner: Hager · Scope: #about only
// Self-contained: no router, no theme state, no globals.
// TODO(content): timeline years and social URLs are placeholders.
// ============================================================
import { useEffect, useRef } from 'react';
import './About.module.css';

const MILESTONES = [
  {
    year: '2023',
    title: 'The idea',
    text: 'The founders start sketching a portfolio builder made for developers.'
  },
  {
    year: '2024',
    title: 'First version',
    text: 'GitHub import and the first three templates go live.'
  },
  {
    year: '2025',
    title: '4,000+ portfolios',
    text: 'The community grows across MENA and Europe, one shared link at a time.'
  },
  {
    year: 'Today',
    now: true,
    title: 'AI and job matching',
    text: 'AI writing and job matching help people get discovered.'
  }
];

const VALUES = [
  {
    title: 'Our mission',
    text: 'Help every builder tell their work story beautifully — without fighting a website builder.',
    icon: (
      <>
        <circle cx="12" cy="12" r="9" />
        <circle cx="12" cy="12" r="5" />
        <circle cx="12" cy="12" r="1" />
      </>
    )
  },
  {
    title: 'Open to everyone',
    text: 'Developers first, then every creative field: design, photography, writing and more.',
    icon: (
      <>
        <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
      </>
    )
  },
  {
    title: 'Quietly helpful',
    text: 'No noise, no growth hacks. Just a portfolio that stays discoverable while you build.',
    icon: (
      <>
        <path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" />
        <path d="M13.73 21a2 2 0 0 1-3.46 0" />
      </>
    )
  }
];

// TODO(content): replace with the real PortfolioGenie profiles.
const SOCIALS = [
  { label: 'LinkedIn', mark: 'in', href: 'https://www.linkedin.com/' },
  { label: 'GitHub', mark: 'G', href: 'https://github.com/' },
  { label: 'X', mark: 'X', href: 'https://x.com/' },
  { label: 'Facebook', mark: 'f', href: 'https://www.facebook.com/' },
  // TODO(content): add the real WhatsApp number, e.g. https://wa.me/20XXXXXXXXXX
  { label: 'WhatsApp', mark: 'W', href: 'https://wa.me/' },
  { label: 'Email', mark: '@', href: 'mailto:hello@portfoliogenie.app' }
];

// ------------------------------------------------------------
// About section (default export: used by the /about route and the Landing Page)
// ------------------------------------------------------------
export default function About({ contactHref = '#contact' }) {
  const sectionRef = useRef(null);

  // Progressive enhancement: highlight the milestone crossing the
  // middle of the viewport. Content is visible without this effect.
  useEffect(() => {
    const section = sectionRef.current;
    if (!section || !('IntersectionObserver' in window)) return undefined;

    const milestones = section.querySelectorAll('.pg-about__milestone');
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          entry.target.classList.toggle('is-active', entry.isIntersecting);
        });
      },
      { rootMargin: '-30% 0px -45% 0px', threshold: 0 }
    );

    milestones.forEach((milestone) => observer.observe(milestone));
    return () => observer.disconnect();
  }, []);

  return (
    <section
      className="pg-about"
      id="about"
      aria-labelledby="pg-about-title"
      ref={sectionRef}
    >
      <div className="pg-about__inner">
        <header className="pg-about__head">
          <h1 className="pg-about__title" id="pg-about-title">
            Who we are
            <br />
            <span>and why we built PortfolioGenie</span>
          </h1>
          <p className="pg-about__lead">
            We are a small team of developers and designers who kept watching good
            work get overlooked. So we built a quieter, faster way to turn projects
            into a portfolio that speaks for itself.
          </p>
        </header>

        <div className="pg-about__story">
          <div className="pg-about__story-copy" style={{ '--d': 0 }}>
            <h2>Our story</h2>
            <p>
              PortfolioGenie started as a weekend tool for friends who were tired of
              rebuilding the same portfolio every time they applied for a job. It grew
              into a home for 4,000+ portfolios across MENA and Europe — still built by
              a small team, still focused on the work.
            </p>
            <figure className="pg-about__belief">
              <blockquote>
                Your work deserves to be seen — not buried in a folder of screenshots.
              </blockquote>
              <figcaption>What we believe</figcaption>
            </figure>
          </div>

          <ol className="pg-about__timeline" aria-label="Our milestones">
            {MILESTONES.map((milestone, index) => (
              <li
                className="pg-about__milestone"
                key={milestone.title}
                style={{ '--d': index + 1 }}
              >
                <span
                  className={
                    milestone.now
                      ? 'pg-about__year pg-about__year--now'
                      : 'pg-about__year'
                  }
                >
                  {milestone.year}
                </span>
                <h3>{milestone.title}</h3>
                <p>{milestone.text}</p>
              </li>
            ))}
          </ol>
        </div>

        <div className="pg-about__values">
          {VALUES.map((value, index) => (
            <article
              className="pg-about__value"
              key={value.title}
              style={{ '--d': index }}
            >
              <span className="pg-about__value-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24">{value.icon}</svg>
              </span>
              <h3>{value.title}</h3>
              <p>{value.text}</p>
            </article>
          ))}
        </div>

        <div className="pg-about__connect">
          <div className="pg-about__connect-copy">
            <h2>Find us online</h2>
            <p>
              Follow the updates, or message us directly — we like hearing what
              you’re building.
            </p>
          </div>

          <ul className="pg-about__social" aria-label="PortfolioGenie social links">
            {SOCIALS.map((social) => (
              <li key={social.label}>
                <a
                  href={social.href}
                  target={social.href.startsWith('mailto:') ? undefined : '_blank'}
                  rel={social.href.startsWith('mailto:') ? undefined : 'noopener noreferrer'}
                >
                  <i aria-hidden="true">{social.mark}</i>
                  {social.label}
                </a>
              </li>
            ))}
          </ul>

          <a className="pg-about__cta" href={contactHref}>
            Get in touch
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M5 12h14M13 6l6 6-6 6" />
            </svg>
          </a>
        </div>
      </div>
    </section>
  );
}
