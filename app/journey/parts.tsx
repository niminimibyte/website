import Image from "next/image";
import InstaLink from "../insta-link";

/** Nimisha's note and the contact details, shown at the end of the Journey page. */
export function JourneyEnd() {
  return (
    <>
      <section className="about" aria-labelledby="about-title">
        <figure className="about-photo">
          <Image src="/founder-nimisha.jpg" alt="Nimisha Modi, founder of Noisy Moves, smiling by a lake" width={800} height={1000} sizes="260px" />
          <figcaption>Nimisha Modi, founder</figcaption>
        </figure>
        <div className="about-body">
          <p className="eyebrow">Who makes these</p>
          <h2 id="about-title">Hi, I&apos;m Nimisha.</h2>
          <p>
            I&apos;ve played games for as long as I can remember. Somewhere along the way I noticed the part I liked
            most wasn&apos;t winning. It was the table: people leaning in, shouting, laughing at each other, strangers
            ending the night as friends.
          </p>
          <p>
            Noisy Moves is me trying to cause that on purpose. I design the games, test them on anyone who&apos;ll sit
            down, again and again, at home and at game conventions, and only then get them printed. If one of my games gives you a night like that, I&apos;ve done my job.
          </p>
          <p className="about-sign">Nimisha</p>
        </div>
      </section>
      <section id="contact" className="contact" aria-labelledby="contact-title">
        <h2 id="contact-title">Say hello</h2>
        <dl>
          <div>
            <dt>Orders and questions</dt>
            <dd><a href="mailto:help@noisymoves.com">help@noisymoves.com</a></dd>
          </div>
          <div>
            <dt>Shops, events and everything else</dt>
            <dd><a href="mailto:nimisha@noisymoves.com">nimisha@noisymoves.com</a></dd>
          </div>
          <div>
            <dt>Follow along on Instagram</dt>
            <dd><InstaLink /></dd>
          </div>
        </dl>
      </section>
    </>
  );
}
