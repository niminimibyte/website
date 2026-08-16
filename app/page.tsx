import Image from "next/image";
import SiteShell from "./site-shell";

const capabilities = [
  {
    number: "01",
    title: "Concept Development",
    body: "Turning promising game ideas into structured product directions, audience use cases, and release-ready positioning.",
    visual: "concept",
  },
  {
    number: "02",
    title: "Prototype Planning",
    body: "Testing formats, components, packaging approaches, and user flow before production decisions become expensive.",
    visual: "materials",
  },
  {
    number: "03",
    title: "Production Readiness",
    body: "Preparing practical details for manufacturing partners, material decisions, vendor conversations, and quality checks.",
    visual: "production",
  },
  {
    number: "04",
    title: "Launch Groundwork",
    body: "Building the business, brand, and communication materials needed for market entry and partner outreach.",
    visual: "launch",
  },
];

export default function Home() {
  return (
    <SiteShell>
      <main id="top">
        <section className="opening" aria-labelledby="opening-title">
          <Image
            className="opening-image"
            src="/assets/noisy-moves-hero.png"
            alt="Colorful game packaging and prototype components arranged in a studio"
            fill
            priority
            sizes="100vw"
          />
          <div className="opening-shade" aria-hidden="true" />
          <div className="opening-meta">
            <p>Game manufacturing company</p>
            <p>Original play products / Bengaluru</p>
          </div>
          <h1 id="opening-title" className="opening-wordmark">
            <span>NOISY</span>
            <span>MOVES</span>
          </h1>
          <a className="scroll-cue" href="#introduction">
            <span>Scroll to explore</span>
            <span aria-hidden="true">↓</span>
          </a>
          <div className="intro-curtain" aria-hidden="true">
            <span className="curtain-panel curtain-panel-left" />
            <span className="curtain-panel curtain-panel-right" />
            <strong>NOISY MOVES</strong>
          </div>
        </section>

        <section id="introduction" className="hero-statement">
          <div className="hero-statement-inner reveal">
            <p className="eyebrow">Game manufacturing company</p>
            <h2>Game products, built with intent.</h2>
            <div className="hero-statement-copy">
              <p>
                Noisy Moves develops original play experiences from concept through
                production. We are currently building our first party game while
                establishing a disciplined foundation for future releases.
              </p>
              <div className="actions" aria-label="Hero actions">
                <a className="button button-dark" href="mailto:nimisha@noisymoves.com">
                  Contact Noisy Moves
                </a>
                <a className="button button-line" href="#focus">
                  View current focus
                </a>
              </div>
            </div>
          </div>
        </section>

        <section className="signal-strip" aria-label="Company capabilities summary">
          <div className="signal-track">
            <span>Game design</span>
            <span>Prototyping</span>
            <span>Manufacturing coordination</span>
            <span>Quality planning</span>
            <span>Launch preparation</span>
            <span aria-hidden="true">Game design</span>
            <span aria-hidden="true">Prototyping</span>
            <span aria-hidden="true">Manufacturing coordination</span>
            <span aria-hidden="true">Quality planning</span>
            <span aria-hidden="true">Launch preparation</span>
          </div>
        </section>

        <section id="focus" className="focus-section section-pad">
          <div className="focus-heading reveal">
            <p className="eyebrow">Current focus</p>
            <h2>Building a focused first release.</h2>
          </div>
          <figure className="focus-media reveal">
            <Image
              src="/assets/noisy-moves-materials.png"
              alt="Game material, color, and packaging studies"
              fill
              sizes="(max-width: 768px) 100vw, 72vw"
            />
          </figure>
          <div className="focus-note reveal">
            <span aria-hidden="true">↳</span>
            <p>
              Noisy Moves is currently developing a party game designed for social
              settings and repeat play. The project is in active development, with
              attention on format, production quality, packaging, testing, and market
              readiness.
            </p>
          </div>
        </section>

        <section id="capabilities" className="capabilities-section section-pad">
          <div className="section-heading reveal">
            <p className="eyebrow">Capabilities</p>
            <h2>Built for the full product path.</h2>
            <p>
              We work across the early stages of game product development, shaping
              ideas into clear formats and preparing them for practical production
              conversations.
            </p>
          </div>

          <div className="capability-list">
            {capabilities.map((capability) => (
              <article className="capability-row reveal" key={capability.number}>
                <div className={`capability-visual visual-${capability.visual}`}>
                  {capability.visual === "materials" && (
                    <Image
                      src="/assets/noisy-moves-materials.png"
                      alt="Prototype material and packaging options"
                      fill
                      sizes="(max-width: 768px) 100vw, 45vw"
                    />
                  )}
                  {capability.visual === "production" && (
                    <Image
                      src="/assets/noisy-moves-production.png"
                      alt="Game production components arranged for review"
                      fill
                      sizes="(max-width: 768px) 100vw, 45vw"
                    />
                  )}
                  {(capability.visual === "concept" || capability.visual === "launch") && (
                    <div className="visual-field" aria-hidden="true">
                      <span />
                      <span />
                      <span />
                    </div>
                  )}
                </div>
                <div className="capability-copy">
                  <span className="row-index">{capability.number}</span>
                  <h3>{capability.title}</h3>
                  <p>{capability.body}</p>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="process-band" aria-label="Product development process">
          <div className="process-track">
            <div><span>01</span><strong>Define</strong></div>
            <div><span>02</span><strong>Prototype</strong></div>
            <div><span>03</span><strong>Test</strong></div>
            <div><span>04</span><strong>Prepare</strong></div>
            <div><span>05</span><strong>Launch</strong></div>
            <div aria-hidden="true"><span>01</span><strong>Define</strong></div>
            <div aria-hidden="true"><span>02</span><strong>Prototype</strong></div>
            <div aria-hidden="true"><span>03</span><strong>Test</strong></div>
            <div aria-hidden="true"><span>04</span><strong>Prepare</strong></div>
            <div aria-hidden="true"><span>05</span><strong>Launch</strong></div>
          </div>
        </section>

        <section id="about" className="about-section section-pad">
          <div className="about-heading reveal">
            <p className="eyebrow">About</p>
            <h2>A focused game manufacturing company.</h2>
          </div>
          <div className="about-copy reveal">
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

        <section id="contact" className="contact-section section-pad">
          <p className="eyebrow reveal">Business inquiries</p>
          <h2 className="reveal">Vendor, distribution, and collaboration conversations.</h2>
          <div className="contact-bottom reveal">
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
    </SiteShell>
  );
}
