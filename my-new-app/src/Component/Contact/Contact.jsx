// ============================================================
// PortfolioGenie — Contact us section
// Owner: Hager · Scope: #contact only
// Four info cards: email, phone, address and working hours.
// ============================================================
import './Contact.module.css';

function MailIcon() {
  return (
    <svg viewBox="0 0 24 24">
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m3 7 9 6 9-6" />
    </svg>
  );
}

function PhoneIcon() {
  return (
    <svg viewBox="0 0 24 24">
      <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.2a2 2 0 0 1 2.1-.5c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z" />
    </svg>
  );
}

function PinIcon() {
  return (
    <svg viewBox="0 0 24 24">
      <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0z" />
      <circle cx="12" cy="10" r="3" />
    </svg>
  );
}

function ClockIcon() {
  return (
    <svg viewBox="0 0 24 24">
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </svg>
  );
}

// TODO(content): confirm the real email, phone number and address.
const CONTACT_DETAILS = [
  {
    id: 'email',
    title: 'Email',
    href: 'mailto:portfoliojonai@gmail.com',
    lines: ['portfoliojonai@gmail.com'],
    Icon: MailIcon
  },
  {
    id: 'phone',
    title: 'Phone',
    // Add href: 'tel:+20…' once the real number is confirmed.
    lines: ['0100 XXX XXXX'],
    Icon: PhoneIcon
  },
  {
    id: 'address',
    title: 'Address',
    lines: ['Egypt, Cairo'],
    Icon: PinIcon
  },
  {
    id: 'hours',
    title: 'Working hours',
    lines: [
      'Sunday to Thursday, 9 AM to 5 PM.',
      'We reply within one business day.'
    ],
    Icon: ClockIcon
  }
];

export default function Contact() {
  return (
    <section className="pg-contact" id="contact" aria-labelledby="pg-contact-title">
      <div className="pg-contact__inner">
        <header className="pg-contact__head">
          <h1 className="pg-contact__title" id="pg-contact-title">
            Contact us
          </h1>
          <p className="pg-contact__lead">
            We’d love to hear from you. Reach out any time.
          </p>
        </header>

        <ul className="pg-contact__cards">
          {CONTACT_DETAILS.map(({ id, title, href, lines, Icon }) => (
            <li className="pg-contact__card" key={id}>
              <span className="pg-contact__icon" aria-hidden="true">
                <Icon />
              </span>
              <h2 className="pg-contact__card-title">{title}</h2>
              {href ? (
                <a className="pg-contact__card-text" href={href}>
                  {lines.map((line) => (
                    <span key={line}>{line}</span>
                  ))}
                </a>
              ) : (
                <p className="pg-contact__card-text">
                  {lines.map((line) => (
                    <span key={line}>{line}</span>
                  ))}
                </p>
              )}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
