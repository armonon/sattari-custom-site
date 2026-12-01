import { Link } from 'react-router-dom';
import ServiceInquiryForm from './ServiceInquiryForm';
import { localSeoPages } from './LocalSeoPage';
import { SEO, StructuredData } from '../utils/seo';
import { BUSINESS, breadcrumbSchema, businessSchema } from '../data/siteSeo';
import { studioPricing } from '../data/servicePricing';
import './LocalSeoPage.css';
import './StudioSplashPage.css';

const page = localSeoPages['recording-studio'];

const offers = [
  {
    title: 'Record your instrument',
    body: 'Bring your instrument and record a part, a demo or a full take.',
  },
  {
    title: 'Record your voice',
    body: 'Lay down vocals, a demo or a voice recording for your project.',
  },
  {
    title: 'Produce songs with us',
    body: 'Start with an idea or a rough demo and we will work with you to build it into a finished song.',
  },
  {
    title: 'Small rehearsal room',
    body: `Practice or rehearse with your band for $${studioPricing.perHour} an hour.`,
    featured: true,
  },
];

export default function StudioSplashPage() {
  return (
    <section className="section page-header-offset services-shell studio-splash-shell">
      <SEO title={page.seoTitle} description={page.description} url={page.url} />
      <StructuredData
        data={{
          '@context': 'https://schema.org',
          '@type': 'Service',
          name: page.schemaName,
          description: page.description,
          url: page.url,
          areaServed: BUSINESS.areas,
          provider: { '@id': businessSchema['@id'] },
          serviceType: ['Recording studio', 'Music production', 'Rehearsal room'],
          offers: {
            '@type': 'Offer',
            name: 'Small rehearsal room',
            price: studioPricing.perHour,
            priceCurrency: 'USD',
            unitText: 'per hour',
            url: page.url,
          },
        }}
      />
      <StructuredData
        data={{
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: page.faqs.map((faq) => ({
            '@type': 'Question',
            name: faq.q,
            acceptedAnswer: { '@type': 'Answer', text: faq.a },
          })),
        }}
      />
      <StructuredData
        data={breadcrumbSchema([
          { name: 'Home', path: '/' },
          { name: 'Local services', path: '/services' },
          { name: 'Studio', path: '/services/recording-studio-rental-los-angeles' },
        ])}
      />

      <nav className="container local-seo-breadcrumb" aria-label="Breadcrumb">
        <ol>
          <li>
            <Link to="/services">Local services</Link>
            <span className="crumb-sep" aria-hidden="true">
              /
            </span>
          </li>
          <li>
            <span aria-current="page">Studio</span>
          </li>
        </ol>
      </nav>

      <header className="container studio-splash-hero">
        <p className="eyebrow">Sattari Studio · Woodland Hills</p>
        <h1>
          <span>Record it.</span> <span>Produce it.</span> <span>Rehearse it.</span>
        </h1>
        <p className="studio-splash-lead">
          Record your instrument or your voice, produce songs with us, or book our small rehearsal
          room. Everything for getting a song from idea to finished, in one place in Woodland Hills.
        </p>
        <div className="hero-actions services-actions">
          <a className="button button-solid" href="#studio-inquiry">
            Arrange studio time
          </a>
          <a className="button button-outline" href={BUSINESS.phoneHref}>
            Call {BUSINESS.phoneDisplay}
          </a>
        </div>
        <p className="studio-splash-hours">Studio hours: {BUSINESS.studioHoursNote}</p>
      </header>

      <section className="container studio-splash-offers" aria-label="What we offer">
        {offers.map((offer) => (
          <article
            key={offer.title}
            className={`info-card studio-splash-card${offer.featured ? ' is-featured' : ''}`}
          >
            <h2>{offer.title}</h2>
            <p>{offer.body}</p>
            {offer.featured ? (
              <p className="studio-splash-price">
                <strong>{`$${studioPricing.perHour}`}</strong> / hour
              </p>
            ) : null}
          </article>
        ))}
      </section>

      <section className="container studio-splash-more" aria-labelledby="studio-more">
        <h2 id="studio-more">Also from Sattari</h2>
        <ul className="service-list">
          <li>
            <Link to="/mohammad-sattari">Live drums over your track</Link> with Mohammad Sattari,
            who has 50 years of drumming experience
          </li>
          <li>
            <Link to="/studio">Sattari Studio tools</Link> to separate stems, find a song&apos;s key
            and tempo and more, free in your browser
          </li>
          <li>
            <Link to="/services/music-lessons-los-angeles">Guitar and drum classes</Link>
          </li>
          <li>
            <Link to="/services/instrument-repair-los-angeles">
              Repair and restoration for your instruments
            </Link>
          </li>
        </ul>
      </section>

      <div className="container service-form-shell" id="studio-inquiry">
        <div className="service-form-copy section-header narrow">
          <p className="eyebrow">Studio &amp; rehearsal bookings</p>
          <h2>Your next session starts here.</h2>
          <p>
            Tell us what you want to record or produce, or pick a time for the rehearsal room. We
            confirm availability and arrangements with you.
          </p>
        </div>
        <ServiceInquiryForm initialService={page.formService} source="Studio splash page" />
      </div>

      <div className="container local-seo-faq">
        <div className="section-header narrow">
          <h2>Studio questions</h2>
        </div>
        <div className="faq-list">
          {page.faqs.map((faq) => (
            <details className="faq-item" key={faq.q}>
              <summary className="faq-question">{faq.q}</summary>
              <p className="faq-answer">{faq.a}</p>
            </details>
          ))}
        </div>
      </div>

      <section className="container category-local-help">
        <h2>Visit Sattari Music</h2>
        <p>
          {BUSINESS.name}: {BUSINESS.addressLine}. {BUSINESS.shopHoursNote}
        </p>
        <div className="local-contact-links">
          <a href={BUSINESS.phoneHref}>{BUSINESS.phoneDisplay}</a>
          <a href={BUSINESS.directions} target="_blank" rel="noopener noreferrer">
            Get directions
          </a>
          <Link to="/services/rehearsal-space-los-angeles">Rehearsal space details</Link>
        </div>
      </section>
    </section>
  );
}
