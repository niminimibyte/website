import Image from "next/image";

export default function Home() {
  return (
    <>
      <header className="site-header">
        <a className="brand" href="#top" aria-label="Noisy Moves home">
          <span className="brand-mark" aria-hidden="true">
            NM
          </span>
          <span>Noisy Moves</span>
        </a>
        <nav className="nav" aria-label="Primary navigation">
          <a href="#focus">Focus</a>
          <a href="#capabilities">Capabilities</a>
          <a href="#about">About</a>
          <a href="#contact">Contact</a>
        </nav>
      </header>

      <main id="top">
        <section className="hero">
          <div className="hero-copy">
            <p className="eyebrow">Game manufacturing company</p>
            <h1>Game products, built with intent.</h1>
            <p className="hero-text">
              Noisy Moves develops original play experiences from concept through
              production. We are currently building our first party game while
              establishing a disciplined foundation for future releases.
            </p>
            <div className="actions" aria-label="Hero actions">
              <a className="button primary" href="mailto:nimisha@noisymoves.com">
                Contact Noisy Moves
              </a>
              <a className="button secondary" href="#focus">
                View current focus
              </a>
            </div>
          </div>
          <div
            className="hero-visual"
            aria-label="Abstract prototype and packaging visual"
          >
            <Image
              src="/assets/noisy-moves-hero.png"
              alt=""
              width={1717}
              height={916}
              priority
            />
          </div>
        </section>

        <section className="signal-strip" aria-label="Company capabilities summary">
          <span>Game design</span>
          <span>Prototyping</span>
          <span>Manufacturing coordination</span>
          <span>Quality planning</span>
          <span>Launch preparation</span>
        </section>

        <section id="focus" className="section current-focus">
          <div>
            <p className="eyebrow">Current focus</p>
            <h2>Building a focused first release.</h2>
          </div>
          <p>
            Noisy Moves is currently developing a party game designed for social
            settings and repeat play. The project is in active development, with
            attention on format, production quality, packaging, testing, and market
            readiness.
          </p>
        </section>

        <section id="capabilities" className="section">
          <div className="section-heading">
            <p className="eyebrow">Capabilities</p>
            <h2>Built for the full product path.</h2>
            <p>
              We work across the early stages of game product development, shaping
              ideas into clear formats and preparing them for practical production
              conversations.
            </p>
          </div>

          <div className="capability-grid">
            <article className="capability-card">
              <span className="card-index">01</span>
              <h3>Concept Development</h3>
              <p>
                Turning promising game ideas into structured product directions,
                audience use cases, and release-ready positioning.
              </p>
            </article>
            <article className="capability-card accent-warm">
              <span className="card-index">02</span>
              <h3>Prototype Planning</h3>
              <p>
                Testing formats, components, packaging approaches, and user flow
                before production decisions become expensive.
              </p>
            </article>
            <article className="capability-card">
              <span className="card-index">03</span>
              <h3>Production Readiness</h3>
              <p>
                Preparing practical details for manufacturing partners, material
                decisions, vendor conversations, and quality checks.
              </p>
            </article>
            <article className="capability-card accent-coral">
              <span className="card-index">04</span>
              <h3>Launch Groundwork</h3>
              <p>
                Building the business, brand, and communication materials needed
                for market entry and partner outreach.
              </p>
            </article>
          </div>
        </section>

        <section id="about" className="section split-section">
          <div className="section-heading compact">
            <p className="eyebrow">About</p>
            <h2>A focused game manufacturing company.</h2>
          </div>
          <div className="about-copy">
            <p>
              Noisy Moves was created to build original games with a clear balance
              of creativity, structure, and commercial readiness.
            </p>
            <p>
              The company is starting with one focused project and a long-term view
              of developing high-quality game products for social play.
            </p>
          </div>
        </section>

        <section className="process-band" aria-label="Product development process">
          <div>
            <span>01</span>
            <strong>Define</strong>
          </div>
          <div>
            <span>02</span>
            <strong>Prototype</strong>
          </div>
          <div>
            <span>03</span>
            <strong>Test</strong>
          </div>
          <div>
            <span>04</span>
            <strong>Prepare</strong>
          </div>
          <div>
            <span>05</span>
            <strong>Launch</strong>
          </div>
        </section>

        <section id="contact" className="section contact-section">
          <div>
            <p className="eyebrow">Business inquiries</p>
            <h2>Vendor, distribution, and collaboration conversations.</h2>
          </div>
          <div className="contact-panel">
            <p>
              For manufacturing, distribution, collaboration, or business-related
              conversations, reach Noisy Moves at:
            </p>
            <a className="email-link" href="mailto:nimisha@noisymoves.com">
              nimisha@noisymoves.com
            </a>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <span>Noisy Moves</span>
        <span>Game products in development</span>
      </footer>
    </>
  );
}
