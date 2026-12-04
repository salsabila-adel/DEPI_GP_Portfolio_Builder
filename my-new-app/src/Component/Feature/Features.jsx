// ============================================================
// PortfolioGenie — Features (section + page wrapper)
// Owner: Hager · Scope: #features only
// - Features      (named export)   -> used inside the Landing Page
// - FeaturesPage  (default export) -> used by the /features route
// ============================================================
import './Features.css';

const FEATURES = [
  {
    id: 'github',
    title: 'GitHub import',
    text: 'Connect once and bring in repos, READMEs, stars and languages — no copy-paste, no blank page.',
    tag: 'Import',
    icon: (
      <>
        <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.4 5.4 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
        <path d="M9 18c-4.51 2-5-2-7-2" />
      </>
    )
  },
  {
    id: 'ai',
    title: 'AI writing',
    text: 'Draft your bio and project stories in your own voice, then edit every word until it sounds like you.',
    tag: 'AI',
    icon: (
      <>
        <path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3z" />
        <path d="M19 15l.9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9L19 15z" />
      </>
    )
  },
  // {
  //   id: 'templates',
  //   title: 'Ready templates',
  //   text: 'Start with a layout you love. Switch templates any time without losing a single project.',
  //   tag: 'Design',
  //   icon: (
  //     <>
  //       <rect x="3" y="3" width="18" height="18" rx="2" />
  //       <path d="M3 9h18M9 21V9" />
  //     </>
  //   )
  // },
  // {
  //   id: 'domain',
  //   title: 'Your own domain',
  //   text: 'Publish on a free PortfolioGenie link or connect the domain you already own. One clean address.',
  //   tag: 'Publishing',
  //   icon: (
  //     <>
  //       <circle cx="12" cy="12" r="9" />
  //       <path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" />
  //     </>
  //   )
  // },
  {
    id: 'pdf',
    title: 'PDF export',
    text: 'Download the whole portfolio as a clean, print-ready PDF for applications and client decks.',
    tag: 'Export',
    icon: <path d="M12 3v12m0 0-4-4m4 4 4-4M4 21h16" />
  },
  {
    id: 'discover',
    title: 'Get discovered',
    text: 'Stay quietly discoverable while recruiters and teams find the work that actually fits.',
    tag: 'Careers',
    icon: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="m15.5 8.5-2 5-5 2 2-5z" />
      </>
    )
  }
];

// Pointer spotlight is a visual extra: mouse/trackpad only, and
// never when the user asked for reduced motion.
function handlePointerMove(event) {
  if (event.pointerType !== 'mouse') return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const card = event.currentTarget;
  const rect = card.getBoundingClientRect();
  card.style.setProperty('--pgf-x', `${event.clientX - rect.left}px`);
  card.style.setProperty('--pgf-y', `${event.clientY - rect.top}px`);
}

function handlePointerLeave(event) {
  const card = event.currentTarget;
  card.style.removeProperty('--pgf-x');
  card.style.removeProperty('--pgf-y');
}

// ------------------------------------------------------------
// Features section (named export: reused in the Landing Page)
// ------------------------------------------------------------
export default function Features({ signupHref = '/signup' }) {
  return (
    <section className="pg-features" id="features" aria-labelledby="pg-features-title">
      <div className="pg-features__inner">
        <header className="pg-features__head">
          <h2 className="pg-features__title" id="pg-features-title">
            Everything your portfolio needs
          </h2>
          <p className="pg-features__lead">
            Built for developers first — open to every creative field. Six quiet
            superpowers behind one link.
          </p>
        </header>

        <ul className="pg-features__grid" role="list">
          {FEATURES.map((feature, index) => (
            <li
              className="pg-feature"
              key={feature.id}
              style={{ '--i': index }}
              onPointerMove={handlePointerMove}
              onPointerLeave={handlePointerLeave}
            >
              <span className="pg-feature__icon" aria-hidden="true">
                <svg viewBox="0 0 24 24">{feature.icon}</svg>
              </span>
              <h3 className="pg-feature__title">{feature.title}</h3>
              <p className="pg-feature__text">{feature.text}</p>
              <span className="pg-feature__tag">{feature.tag}</span>
            </li>
          ))}
        </ul>

        <p className="pg-features__foot">
          Every feature is included in the free plan.{' '}
          <a className="pg-features__link" href={signupHref}>
            Start building free
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M5 12h14M13 6l6 6-6 6" />
            </svg>
          </a>
        </p>
      </div>
    </section>
  );
}
