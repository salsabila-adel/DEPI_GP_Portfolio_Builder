import styles from "./how_it_works.module.css";


const VIDEO_SRC = "/Howitwork.mp4";

const isFile = /\.(mp4|webm|ogg)$/i.test(VIDEO_SRC);

const steps = [
  { title: "Create your account", text: "Sign up with GitHub or email." },
  {
    title: "Import your work",
    text: "Connect GitHub or upload projects with images and links.",
  },
  {
    title: "Pick a template",
    text: "Browse designs and switch without losing content.",
  },
  {
    title: "Customize",
    text: "Edit text, colors and sections. Let AI write the first draft.",
  },
  {
    title: "Publish and share",
    text: "Go live on a free link, add your domain, or download a PDF.",
  },
];

export default function HowItWorks() {
  return (
    <main className={styles.page}>
      <h1 className={styles.title}>From idea to live portfolio</h1>
      <p className={styles.lead}>Five steps. No design skills needed.</p>

      {}
      <div className={styles.video}>
        {!VIDEO_SRC && (
          <div className={styles.placeholder}>
            <span className={styles.play}>
              <i className="bi bi-play-fill" aria-hidden="true" />
            </span>
            <b>Watch the demo</b>
            <small>See how to build a portfolio in about a minute</small>
          </div>
        )}

        {VIDEO_SRC && isFile && (
          <video
            className={styles.media}
            src={VIDEO_SRC}
            controls
            preload="metadata"
          />
        )}

        {VIDEO_SRC && !isFile && (
          <iframe
            className={styles.media}
            src={VIDEO_SRC}
            title="PortfolioGenie demo"
            allow="accelerometer; autoplay; encrypted-media; picture-in-picture"
            allowFullScreen
          />
        )}
      </div>
      <ol className={styles.steps}>
        {steps.map(({ title, text }, i) => (
          <li key={title} className={styles.step}>
            <span className={styles.number}>{i + 1}</span>
            <div>
              <h3 className={styles.stepTitle}>{title}</h3>
              <p className={styles.stepText}>{text}</p>
            </div>
          </li>
        ))}
      </ol>
    </main>
  );
}