import Link from "next/link";
import Brand from "../components/Brand";
import HomeIllustration from "../components/HomeIllustration";
import styles from "./home.module.css";

export const metadata = {
  title: "GraphSense — Graphs you can hear and feel",
  description:
    "Explore maths graphs through sound, raised 3D-printable models and practice. Start with an original example, without an account or API key.",
};

const steps = [
  {
    title: "Start with a graph",
    text: "Upload your graph or type its values. You can also try an example. Check the data before you explore.",
  },
  {
    title: "Hear the shape",
    text: "Follow the changing pitch. Move point by point, hear exact values and explore at your own pace.",
  },
  {
    title: "Make it tangible",
    text: "Generate a raised STL for 3D printing, build on a reusable board and practise with the same graph.",
  },
];

export default function Home() {
  return (
    <div className={styles.home}>
      <a className="skip" href="#home-content">
        Skip to content
      </a>
      <header className={styles.header}>
        <Link href="/" className={styles.brand} aria-label="GraphSense home">
          <Brand />
        </Link>
        <nav aria-label="Main navigation" className={styles.nav}>
          <a href="#how-it-works">How it works</a>
          <Link href="/explore" prefetch={false} className={styles.navAction}>
            Open workspace <span aria-hidden="true">↗</span>
          </Link>
        </nav>
      </header>
      <main id="home-content" tabIndex={-1} className={styles.main}>
        <section className={styles.hero} aria-labelledby="home-title">
          <div className={styles.heroCopy}>
            <p className={styles.eyebrow}>
              <span aria-hidden="true" /> MATHS THROUGH SOUND AND TOUCH
            </p>
            <h1 id="home-title">
              Graphs you can <em>hear.</em> And <em>feel.</em>
            </h1>
            <p className={styles.intro}>
              A graph is more than something to look at. Explore its shape
              through sound, bring it into your hands and discover the maths for
              yourself.
            </p>
            <div className={styles.actions}>
              <Link
                href="/explore"
                prefetch={false}
                className={styles.primaryAction}
              >
                Add your graph <span aria-hidden="true">↗</span>
              </Link>
              <Link
                href="/explore?example=tank"
                prefetch={false}
                className={styles.secondaryAction}
              >
                Try an example <span aria-hidden="true">↗</span>
              </Link>
            </div>
            <p className={styles.startNote}>
              Bring your own graph, or try an example. No account needed.
            </p>
          </div>
          <HomeIllustration />
        </section>
        <div className={styles.principles} aria-label="Ways to explore">
          <span>Listen at your pace</span>
          <span>Explore with a keyboard</span>
          <span>Create a raised 3D model</span>
        </div>
        <section
          id="how-it-works"
          className={styles.howItWorks}
          aria-labelledby="how-title"
        >
          <div className={styles.sectionHeading}>
            <p className={styles.eyebrow}>
              A DIFFERENT WAY INTO THE SAME MATHS
            </p>
            <h2 id="how-title">
              One graph.
              <br />
              More ways to understand.
            </h2>
          </div>
          <ol className={styles.steps}>
            {steps.map(({ title, text }, index) => (
              <li key={title}>
                <span className={styles.stepNumber}>0{index + 1}</span>
                <h3>{title}</h3>
                <p>{text}</p>
              </li>
            ))}
          </ol>
        </section>
        <section
          className={styles.invitation}
          aria-labelledby="invitation-title"
        >
          <div>
            <p className={styles.eyebrow}>BUILT FOR EXPLORATION</p>
            <h2 id="invitation-title">
              Less standing back.
              <br />
              More finding out.
            </h2>
          </div>
          <div>
            <p>
              For blind and low-vision learners, and the teachers learning
              alongside them. Sound, touch and practice stay connected to the
              values you have checked.
            </p>
            <Link
              href="/explore?example=tank"
              prefetch={false}
              className={styles.lightAction}
            >
              Try the tank example <span aria-hidden="true">↗</span>
            </Link>
          </div>
        </section>
        <p className={styles.prototypeNote}>
          A classroom prototype. Physical printing, tactile-reader usability and
          learning outcomes remain unverified.
        </p>
      </main>
      <footer className={styles.footer}>
        <span>
          GraphSense <span aria-hidden="true">·</span> Maths through sound and
          touch
        </span>
        <span>Made to be explored.</span>
      </footer>
    </div>
  );
}
