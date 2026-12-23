import { Link } from 'react-router-dom';
import SattariPortrait from './SattariPortrait';
import InstagramShowreel from './InstagramShowreel';

export function FounderIntro({ className = 'section section-contrast' }) {
  return (
    <section className={className}>
      <div className="container about-row">
        <div className="about-row-copy">
          <p className="eyebrow">About Sattari Music</p>
          <h2>Founded by Mohammad Sattari</h2>
          <p>
            Mohammad Sattari is a professional drummer with 50 years of drumming experience around
            the world, based in Woodland Hills, California. Sattari Music grew from that background:
            instruments hand-selected and sold directly, online tools built for practice and
            production, and an appointment-only shop in Woodland Hills for players in the San
            Fernando Valley who need repair, setup, rentals or lesson space.{' '}
            <Link to="/mohammad-sattari">Read Mohammad&apos;s profile</Link>.
          </p>
          <p>
            The catalog covers cymbals, drumsticks, violins, guitars and accessories. The online
            side includes a stem separator, Sattari Songboard browser studio, guitar practice and
            experimental music tools. Explore current tools and their limits in the Sattari Hub.
          </p>
        </div>
        <div className="about-row-portrait">
          <SattariPortrait />
        </div>
      </div>
    </section>
  );
}

export function InstagramSection() {
  return (
    <section className="section instagram-row">
      <div className="instagram-row-inner">
        <div
          className="info-card instagram-card"
          style={{ width: '100%', margin: '0 auto', textAlign: 'center' }}
        >
          <p className="card-kicker" style={{ marginInline: 'auto' }}>
            Follow us on Instagram
          </p>
          <h3>@sattari.music</h3>
          <a
            className="instagram-profile-link"
            href="https://www.instagram.com/sattari.music/"
            target="_blank"
            rel="noopener noreferrer"
          >
            Open Instagram profile
          </a>
          <InstagramShowreel />
        </div>
      </div>
    </section>
  );
}

export default function AboutSection() {
  return (
    <>
      <FounderIntro />
      <InstagramSection />
    </>
  );
}
