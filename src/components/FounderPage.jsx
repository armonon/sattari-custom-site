import { Link } from 'react-router-dom';
import InstagramShowreel from './InstagramShowreel';
import ServiceInquiryForm from './ServiceInquiryForm';
import { SEO, StructuredData } from '../utils/seo';
import {
  BUSINESS,
  PAGE_SEO,
  SITE_ORIGIN,
  absoluteUrl,
  breadcrumbSchema,
  organizationSchema,
} from '../data/siteSeo';
import './LocalSeoPage.css';
import './FounderPage.css';

const PORTRAIT = '/sattari site/MO.png';

const founderFaqs = [
  {
    q: 'Can Mohammad record live drums over my track?',
    a: 'Yes. Send us the track and describe the song, the feel you want and your deadline. We will confirm how the recording works and what is involved before anything is booked.',
  },
  {
    q: 'How much experience does Mohammad have?',
    a: 'Mohammad Sattari has 50 years of drumming experience, including performing around the world.',
  },
  {
    q: 'How do I get in touch?',
    a: `Use the form on this page or call ${BUSINESS.phoneDisplay}. The Woodland Hills shop is by appointment only.`,
  },
];

const moreLinks = [
  {
    to: '/services/recording-studio-rental-los-angeles',
    title: 'Studio',
    body: 'Record your instrument or voice, or rehearse.',
  },
  {
    to: '/services/music-lessons-los-angeles',
    title: 'Classes',
    body: 'Guitar and drum classes.',
  },
  {
    to: '/services/instrument-repair-los-angeles',
    title: 'Repair',
    body: 'Restore, customize or adjust your instrument.',
  },
  { to: '/shop', title: 'Shop', body: 'Instruments, cymbals, sticks and accessories.' },
];

export default function FounderPage() {
  return (
    <section className="section page-header-offset services-shell founder-shell">
      <SEO {...PAGE_SEO.founder} />
      <StructuredData
        data={breadcrumbSchema([
          { name: 'Home', path: '/' },
          { name: 'About', path: '/about' },
          { name: 'Mohammad Sattari', path: '/mohammad-sattari' },
        ])}
      />
      <StructuredData
        data={{
          '@context': 'https://schema.org',
          '@type': 'ProfilePage',
          '@id': `${PAGE_SEO.founder.url}#profile`,
          url: PAGE_SEO.founder.url,
          name: 'Mohammad Sattari',
          mainEntity: {
            '@type': 'Person',
            '@id': `${SITE_ORIGIN}/#mohammad-sattari`,
            name: 'Mohammad Sattari',
            jobTitle: 'Professional drummer and founder of Sattari Music',
            description:
              'Professional drummer with 50 years of drumming experience around the world. Records live drums over tracks.',
            image: absoluteUrl(PORTRAIT),
            url: PAGE_SEO.founder.url,
            worksFor: { '@id': organizationSchema['@id'] },
            knowsAbout: ['Drumming', 'Live drum recording', 'Percussion'],
          },
        }}
      />
      <StructuredData
        data={{
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: founderFaqs.map((faq) => ({
            '@type': 'Question',
            name: faq.q,
            acceptedAnswer: { '@type': 'Answer', text: faq.a },
          })),
        }}
      />

      <nav className="container local-seo-breadcrumb" aria-label="Breadcrumb">
        <ol>
          <li>
            <Link to="/about">About</Link>
            <span className="crumb-sep" aria-hidden="true">
              /
            </span>
          </li>
          <li>
            <span aria-current="page">Mohammad Sattari</span>
          </li>
        </ol>
      </nav>

      <div className="container founder-hero">
        <img
          className="founder-portrait"
          src={PORTRAIT}
          alt="Mohammad Sattari, drummer and founder of Sattari Music"
          width="480"
          height="600"
        />
        <div className="founder-hero-copy">
          <p className="eyebrow">Drummer · Founder of Sattari Music</p>
          <h1>Mohammad Sattari</h1>
          <p>
            Mohammad is a professional drummer with 50 years of drumming experience, playing around
            the world. He founded Sattari Music in Woodland Hills, California, and still plays and
            records drums.
          </p>
          <ul className="founder-facts" aria-label="At a glance">
            <li>
              <strong>50 years</strong>
              <span>of drumming</span>
            </li>
            <li>
              <strong>Worldwide</strong>
              <span>performing experience</span>
            </li>
            <li>
              <strong>Live drums</strong>
              <span>recorded over your tracks</span>
            </li>
          </ul>
          <div className="hero-actions services-actions">
            <a className="button button-solid" href="#founder-inquiry">
              Ask about drum recording
            </a>
            <a className="button button-outline" href={BUSINESS.phoneHref}>
              Call {BUSINESS.phoneDisplay}
            </a>
          </div>
        </div>
      </div>

      <section className="container founder-feature" aria-labelledby="founder-recording">
        <div>
          <p className="eyebrow">Live drum recording</p>
          <h2 id="founder-recording">Real drums on your song</h2>
          <p>
            Have a track that needs live drums? Mohammad records drums over your music, played live
            rather than programmed, so the part follows the song instead of a loop.
          </p>
          <ul className="service-list">
            <li>Bring a demo, a rough mix or a finished track</li>
            <li>Tell us the feel, tempo and reference songs you have in mind</li>
            <li>We confirm the details and arrangements with you before booking</li>
          </ul>
          <p>
            See the <Link to="/services/recording-studio-rental-los-angeles">studio page</Link> for
            everything else we record and produce.
          </p>
        </div>
      </section>

      <InstagramShowreel
        heading={
          <div className="section-header narrow">
            <p className="eyebrow">From Instagram</p>
            <h2>The Sattari showreel</h2>
            <p>
              Recent posts from{' '}
              <a
                href="https://www.instagram.com/sattari.music/"
                target="_blank"
                rel="noopener noreferrer"
              >
                @sattari.music
              </a>
              .
            </p>
          </div>
        }
      />

      <section className="container founder-more" aria-labelledby="founder-more-title">
        <h2 id="founder-more-title">Work with Sattari</h2>
        <div className="founder-more-grid">
          {moreLinks.map((item) => (
            <Link key={item.to} to={item.to} className="info-card interactive-card-link">
              <h3>{item.title}</h3>
              <p>{item.body}</p>
            </Link>
          ))}
        </div>
      </section>

      <div className="container service-form-shell" id="founder-inquiry">
        <div className="service-form-copy section-header narrow">
          <p className="eyebrow">Get in touch</p>
          <h2>Tell us about your track</h2>
          <p>
            Send the song details, the sound you want and when you need it. We will reply to confirm
            the next step.
          </p>
        </div>
        <ServiceInquiryForm
          initialService="drum-recording"
          source="Mohammad Sattari profile page"
        />
      </div>

      <div className="container local-seo-faq">
        <div className="section-header narrow">
          <h2>Questions about Mohammad</h2>
        </div>
        <div className="faq-list">
          {founderFaqs.map((faq) => (
            <details className="faq-item" key={faq.q}>
              <summary className="faq-question">{faq.q}</summary>
              <p className="faq-answer">{faq.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
