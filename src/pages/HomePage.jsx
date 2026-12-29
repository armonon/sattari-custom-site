import { Link } from 'react-router-dom';
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  AudioLines,
  CalendarClock,
  Drum,
  GraduationCap,
  Gauge,
  Headphones,
  MapPin,
  Music2,
  SlidersHorizontal,
  Split,
  Wrench,
} from 'lucide-react';
import OptimizedProductImage from '../components/OptimizedProductImage';
import HomeDownloads from '../components/HomeDownloads';
import HomeHeroBackground from '../components/HomeHeroBackground';
import HomeInstruments from '../components/HomeInstruments';
import HomeLocalGallery from '../components/HomeLocalGallery';
import { BUSINESS, PAGE_SEO } from '../data/siteSeo';
import { guitarStringPricing } from '../data/guitarStringPricing';
import { lessonPricing } from '../data/servicePricing';
import { bookingPrice, money } from '../utils/studioBooking';
import { SEO } from '../utils/seo';
import './HomePage.css';
import '../components/StringsDiscovery.css';

const categories = [
  {
    name: 'Cymbals',
    note: 'Find your signature voice.',
    path: '/shop/cymbals',
    image: '/sattari site/cymbal.png',
    color: '#f2dc75',
  },
  {
    name: 'Sticks',
    note: 'The start of a good groove.',
    path: '/shop/sticks',
    image: '/sattari site/sticks.png',
    color: '#f1b7cd',
  },
  {
    name: 'Violins',
    note: 'A little more expression.',
    path: '/shop/violins',
    image: '/sattari site/violins/brescia-acoustic.jpg',
    color: '#b5d8f2',
  },
  {
    name: 'Guitar & bass',
    note: 'Electric, acoustic, classical & bass.',
    path: '/shop/guitar-bass',
    image: '/sattari site/guitars/flame-stratocaster.jpg',
    color: '#bce2c8',
  },
  {
    name: 'Essentials',
    note: 'The details make the kit.',
    path: '/shop/essentials',
    image: '/sattari site/drumpad.png',
    color: '#d9cbed',
  },
];
const services = [
  {
    name: 'Instrument repair',
    detail: 'Setups, tuning & a new lease on life.',
    fact: 'Guitars, violins, drums',
    path: '/services/instrument-repair-los-angeles',
    icon: Wrench,
  },
  {
    name: 'Instrument rentals',
    detail: 'The right gear for your next session.',
    fact: 'Sessions, gigs, events',
    path: '/services/instrument-rentals-los-angeles',
    icon: Drum,
  },
  {
    name: 'Lessons & classes',
    detail: 'Good guidance. Your own pace.',
    fact: `Guitar & drums $${lessonPricing.guitarDrumsPerHour} / hour`,
    path: '/services/music-lessons-los-angeles',
    icon: GraduationCap,
  },
  {
    name: 'Studio & rehearsal',
    detail: 'A little room for your big ideas.',
    fact: `${money(bookingPrice(1))} / hour`,
    path: '/services/rehearsal-space-los-angeles',
    icon: Headphones,
  },
];
const HERO_ART_WIDTHS = [640, 960, 1280, 1536];
const tools = [
  {
    name: 'Studio',
    category: 'Make something',
    detail: 'Create and remix in your browser music studio.',
    path: '/studio',
    image: '/images/tools/studio.jpg',
    alt: 'Sattari Studio with four decks and audio loaded',
    icon: SlidersHorizontal,
    status: 'Alpha',
    color: '#f2a4bd',
  },
  {
    name: 'Learn',
    category: 'Find your rhythm',
    detail: 'Learn guitar with songs, chords and guided practice.',
    path: '/learn',
    image: '/images/tools/learn-guitar.jpg',
    alt: 'Sattari Learn song library and interactive guitar practice player',
    icon: Music2,
    status: 'Practice lab',
    color: '#a4ccf3',
  },
  {
    name: 'Stem Separator',
    category: 'Listen closer',
    detail: 'Separate vocals, drums, bass and instruments.',
    path: '/stem-separator',
    image: '/images/tools/separator.jpg',
    alt: 'Stem Separator with completed drum and bass outputs',
    icon: Split,
    status: 'Beta',
    color: '#b9e3c3',
  },
  {
    name: 'Song Key & BPM',
    category: 'Understand a song',
    detail: 'Find a recording’s key, Camelot code and tempo.',
    path: '/studio/keybpm',
    reference: '/tools/key-bpm',
    image: '/images/tools/key-bpm.jpg',
    alt: 'Key & BPM showing a musical key and tempo correction',
    icon: Gauge,
    status: 'Beta',
    color: '#f2dc75',
  },
];

// For now the homepage features only these two tools. Studio and Learn stay
// in the list above and on /hub, so restoring them here is a one-line change.
const HOME_HUB_PATHS = ['/stem-separator', '/studio/keybpm'];
const homeTools = tools.filter((tool) => HOME_HUB_PATHS.includes(tool.path));

export default function HomePage() {
  return (
    <>
      <SEO {...PAGE_SEO.home} />
      <div className="home-page">
        <section className="home-hero" aria-labelledby="home-title">
          <HomeHeroBackground />
          {/* The largest paint on the page. WebP keeps the transparency at a
              fraction of the 1.9 MB PNG, which stays as the fallback. */}
          <picture>
            <source
              type="image/webp"
              srcSet={HERO_ART_WIDTHS.map(
                (width) => `/images/home/sattari-instruments-cutout-${width}.webp ${width}w`
              ).join(', ')}
              sizes="100vw"
            />
            <img
              className="home-hero-art"
              src="/images/home/sattari-instruments-cutout.png"
              alt="An editorial arrangement of Sattari cymbals, guitar, violin and piano keys"
              width="1536"
              height="1024"
              loading="eager"
              // React 18 warns about fetchPriority; the lowercase attribute renders as is.
              // eslint-disable-next-line react/no-unknown-property
              fetchpriority="high"
              decoding="async"
            />
          </picture>
          <div className="home-width home-hero-inner">
            <div className="home-hero-copy">
              <p className="home-eyebrow">
                <span className="home-location-dot" /> Woodland Hills shop · Music tools worldwide
              </p>
              <h1 id="home-title">
                Sattari<span>Music.</span>
              </h1>
              <p className="home-hero-tagline">
                Find your instrument.
                <br />
                Keep it playing.
              </p>
              <p className="home-hero-description">
                Shop guitars, violins, cymbals and accessories.
                <br className="home-desktop-break" /> Repairs and setups in Woodland Hills by
                appointment.
              </p>
              <div className="home-hero-actions">
                <Link to="/shop" className="home-button home-button-blue">
                  Shop instruments <ArrowUpRight size={18} />
                </Link>
                <Link to="/services/instrument-repair-los-angeles" className="home-text-link">
                  Request a repair <Wrench size={17} />
                </Link>
              </div>
              <p className="home-hero-contact">
                <a href={BUSINESS.phoneHref}>{BUSINESS.phoneDisplay}</a>
                <Link to="/visit">Arrange a Woodland Hills visit</Link>
                <a href="#home-hub">Explore free music tools</a>
              </p>
            </div>
            <span className="home-hero-edition">
              Independent spirit.
              <br />
              Endless possibilities.
            </span>
          </div>
        </section>

        <nav className="home-paths" aria-label="Explore Sattari">
          <div className="home-width">
            <a href="#home-shop">
              <span className="home-path-number">01</span>
              <span>
                <strong>Find your instrument</strong>
                <small>The shop</small>
              </span>
              <ArrowDown size={19} />
            </a>
            <a href="#home-local">
              <span className="home-path-number">02</span>
              <span>
                <strong>Make it happen</strong>
                <small>Local services & spaces</small>
              </span>
              <ArrowDown size={19} />
            </a>
            <a href="#home-hub">
              <span className="home-path-number">03</span>
              <span>
                <strong>Follow your curiosity</strong>
                <small>Sattari Hub</small>
              </span>
              <ArrowDown size={19} />
            </a>
            <a href="#home-play">
              <span className="home-path-number">04</span>
              <span>
                <strong>Play something</strong>
                <small>Live instruments</small>
              </span>
              <ArrowDown size={19} />
            </a>
          </div>
        </nav>

        <section
          id="home-shop"
          className="home-shop home-section"
          aria-labelledby="home-shop-title"
        >
          <div className="home-width">
            <div className="home-section-heading">
              <div>
                <p className="home-eyebrow">01 / The good stuff</p>
                <h2 id="home-shop-title">Meet your next instrument.</h2>
              </div>
              <Link to="/shop" className="home-text-link">
                Everything in the shop <ArrowUpRight size={18} />
              </Link>
            </div>
            <div className="home-products">
              {categories.map((category) => (
                <Link
                  to={category.path}
                  key={category.path}
                  className="home-product"
                  style={{ '--product-color': category.color }}
                  aria-label={`Shop ${category.name}`}
                >
                  <div className="home-product-photo">
                    <OptimizedProductImage
                      src={category.image}
                      alt={`Sattari ${category.name.toLowerCase()}`}
                      sizes="(max-width: 600px) 50vw, 20vw"
                    />
                  </div>
                  <div className="home-product-label">
                    <h3>{category.name}</h3>
                    <ArrowUpRight size={19} />
                  </div>
                  <p>{category.note}</p>
                </Link>
              ))}
            </div>
            <div className="home-shop-footnote">
              <span>Instruments, cymbals & the little things that matter.</span>
              <Link to="/visit">
                Online, or in person <MapPin size={14} />
              </Link>
            </div>
            <section className="strings-discovery" aria-labelledby="home-strings-title">
              <h2 id="home-strings-title">Guitar and violin strings in Woodland Hills</h2>
              <p>
                A standard guitar string set is {`$${guitarStringPricing.standardSet}`} at our
                Woodland Hills shop. We carry Ernie Ball and other premium strings. Call to check
                your gauge and arrange pickup, or book a restringing appointment.
              </p>
              <nav aria-label="Strings and restringing">
                <Link to="/guitar-strings-woodland-hills">Guitar strings</Link>
                <Link to="/violin-strings-woodland-hills">Violin strings</Link>
                <Link to="/services/guitar-restringing-woodland-hills">Guitar restringing</Link>
                <Link to="/services/violin-restringing-woodland-hills">Violin restringing</Link>
                <Link to="/tuner">Tune your instrument</Link>
              </nav>
            </section>
          </div>
        </section>

        <section
          id="home-local"
          className="home-local home-section"
          aria-labelledby="home-local-title"
        >
          <div className="home-width">
            <div className="home-section-heading">
              <div>
                <p className="home-eyebrow">02 / A real place. Real people.</p>
                <h2 id="home-local-title">More than a music store.</h2>
              </div>
              <Link to="/services" className="home-text-link">
                Local services <ArrowUpRight size={18} />
              </Link>
            </div>
            <div className="home-local-grid">
              <HomeLocalGallery />
              <div className="home-service-list">
                {services.map(({ name, detail, fact, path, icon: Icon }) => (
                  <Link to={path} key={path} className="home-service">
                    <Icon size={23} strokeWidth={1.5} />
                    <div>
                      <h3>{name}</h3>
                      <p>{detail}</p>
                      <span className="home-service-fact">{fact}</span>
                    </div>
                    <ArrowUpRight size={19} />
                  </Link>
                ))}
              </div>
            </div>
            <div className="home-session">
              <CalendarClock size={20} strokeWidth={1.5} aria-hidden="true" />
              <p>
                <strong>Studio & rehearsal / Every day, 6 PM to midnight</strong>
                <span>
                  {money(bookingPrice(1))} / hour or {money(bookingPrice(4))} for 4 hours. Call to
                  confirm; online booking is not open yet.
                </span>
              </p>
              <Link
                className="home-button home-button-dark"
                to="/services/rehearsal-space-los-angeles#local-inquiry"
              >
                Arrange a session <ArrowUpRight size={17} />
              </Link>
            </div>
            <div className="home-visit">
              <div className="home-visit-copy">
                <p className="home-eyebrow">Find us</p>
                <h3>Woodland Hills, on Topanga Canyon Blvd.</h3>
                <p className="home-visit-address">
                  <MapPin size={16} aria-hidden="true" /> {BUSINESS.addressLine}
                </p>
                <a className="home-visit-hours" href={BUSINESS.phoneHref}>
                  {BUSINESS.shopHoursNote}
                </a>
                <div className="home-visit-actions">
                  <a
                    className="home-button home-button-dark"
                    href={BUSINESS.directions}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Get directions <ArrowUpRight size={17} />
                  </a>
                  <a className="home-text-link" href={BUSINESS.phoneHref}>
                    Call {BUSINESS.phoneDisplay}
                  </a>
                </div>
              </div>
              <div className="home-map">
                <iframe
                  title="Map to Sattari Music in Woodland Hills"
                  src="https://www.google.com/maps?q=SATTARI+Musical+Instruments,+4881+Topanga+Canyon+Blvd+%23202,+Woodland+Hills,+CA+91364&output=embed"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  allowFullScreen
                />
              </div>
            </div>
          </div>
        </section>

        <section
          id="home-hub"
          className="home-digital home-section"
          aria-labelledby="home-hub-title"
        >
          <div className="home-width">
            <div className="home-section-heading">
              <div>
                <p className="home-eyebrow">
                  <AudioLines size={16} /> 03 / A space for your next idea
                </p>
                <h2 id="home-hub-title">
                  Sattari Hub<span>.</span>
                </h2>
                <p className="home-section-description">
                  Separate a song into stems, tune your instrument, and find a song&apos;s key and
                  tempo.
                </p>
              </div>
              <Link to="/hub" className="home-button home-button-light">
                Enter the Hub <ArrowUpRight size={18} />
              </Link>
            </div>
            <div className="home-tools">
              {homeTools.map(
                ({
                  name,
                  category,
                  detail,
                  path,
                  reference,
                  image,
                  alt,
                  icon: Icon,
                  status,
                  color,
                }) => (
                  <article className="home-tool" key={path} style={{ '--tool-color': color }}>
                    <Link to={path} className="home-tool-link" aria-label={`Open Sattari ${name}`}>
                      <div className="home-tool-eyebrow">
                        <span>
                          <Icon size={17} />
                          {category}
                        </span>
                        <small>{status}</small>
                      </div>
                      <h3>
                        {name}
                        <ArrowUpRight size={23} />
                      </h3>
                      <p>{detail}</p>
                      <div className="home-tool-image">
                        <img src={image} alt={alt} width="1440" height="1000" loading="lazy" />
                      </div>
                    </Link>
                    <Link to={reference || `/tools${path}`} className="home-tool-details">
                      Formats, privacy & limits <ArrowRight size={14} />
                    </Link>
                  </article>
                )
              )}
            </div>
            {/* Plain links keep Learn and Studio reachable from the homepage
                (scripts/check-seo.mjs requires them) while only two tools are featured. */}
            <p className="home-hub-more">
              Also in the Hub: <Link to="/tuner">Live instrument tuner</Link>,{' '}
              <Link to="/learn">Learn guitar</Link> and <Link to="/studio">Sattari Studio</Link>.
            </p>
          </div>
        </section>

        <HomeInstruments />

        <HomeDownloads />

        <section className="home-signoff">
          <div className="home-width">
            <div>
              <p className="home-eyebrow">For the love of making music.</p>
              <h2>
                Come as you are.
                <br />
                Leave with a little more sound.
              </h2>
            </div>
            <Link to="/visit" className="home-button home-button-dark">
              Come say hello <ArrowUpRight size={19} />
            </Link>
          </div>
        </section>
      </div>
    </>
  );
}
