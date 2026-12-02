import { guitarStringPricing } from './guitarStringPricing.js';

export const SITE_ORIGIN = 'https://sattarimusic.com';

export const BUSINESS = {
  name: 'Sattari Music',
  alternateName: 'SATTARI Musical Instruments',
  telephone: '+1-424-465-3020',
  phoneDisplay: '(424) 465-3020',
  phoneHref: 'tel:+14244653020',
  googlePhotos: 'https://maps.google.com/maps/contrib/103987062368900608516',
  addressLine: '4881 Topanga Canyon Blvd #202, Woodland Hills, CA 91364',
  shopHoursNote: 'By appointment only. Call to arrange your visit.',
  studioHoursNote: 'Every day, 6 PM to midnight (Los Angeles time).',
  address: {
    '@type': 'PostalAddress',
    streetAddress: '4881 Topanga Canyon Blvd #202',
    addressLocality: 'Woodland Hills',
    addressRegion: 'CA',
    postalCode: '91364',
    addressCountry: 'US',
  },
  areas: ['Woodland Hills', 'Encino', 'Calabasas', 'Los Angeles', 'San Fernando Valley'],
  directions:
    'https://www.google.com/maps/dir/?api=1&destination=4881+Topanga+Canyon+Blvd+%23202,+Woodland+Hills,+CA+91364',
};

export function absoluteUrl(path = '/') {
  return new URL(path, `${SITE_ORIGIN}/`).href;
}

export function canonicalUrl(value = '/') {
  const url = new URL(value, SITE_ORIGIN);
  const path = url.pathname.replace(/\/+$/, '') || '/';
  return absoluteUrl(path);
}

// The music company publishes the online tools; the MusicStore is its local shop.
// A worldwide digital audience does not imply worldwide shipping or repair service.
export const organizationSchema = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  '@id': `${SITE_ORIGIN}/#organization`,
  name: BUSINESS.name,
  alternateName: ['Sattari', BUSINESS.alternateName],
  url: `${SITE_ORIGIN}/`,
  logo: absoluteUrl('/sattari site/sattari logo.png'),
  telephone: BUSINESS.telephone,
  address: BUSINESS.address,
  sameAs: ['https://www.instagram.com/sattari.music/'],
  description:
    'Sattari Music is a California-based music company for musicians worldwide: instruments, online guitar learning and browser music creation, with local instrument services in Woodland Hills.',
};

export const businessSchema = {
  '@context': 'https://schema.org',
  '@type': 'MusicStore',
  '@id': `${SITE_ORIGIN}/#business`,
  name: BUSINESS.name,
  alternateName: BUSINESS.alternateName,
  url: `${SITE_ORIGIN}/`,
  telephone: BUSINESS.telephone,
  address: BUSINESS.address,
  areaServed: BUSINESS.areas,
  parentOrganization: { '@id': organizationSchema['@id'] },
  hasMap: BUSINESS.directions,
  logo: absoluteUrl('/sattari site/sattari logo.png'),
  image: absoluteUrl('/sattari site/sattari logo.png'),
  sameAs: ['https://www.instagram.com/sattari.music/'],
  description:
    'Appointment-only Woodland Hills music store with cymbals, drumsticks, violins, guitars, violin strings and Ernie Ball guitar strings. Services include restringing, instrument repair, rentals and lessons.',
};

export const websiteSchema = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  '@id': `${SITE_ORIGIN}/#website`,
  url: `${SITE_ORIGIN}/`,
  name: BUSINESS.name,
  alternateName: 'Sattari',
  inLanguage: 'en-US',
  description:
    'Shop musical instruments, learn guitar and create music with Sattari browser tools. Local repairs and musician services in Woodland Hills, California.',
  publisher: { '@id': organizationSchema['@id'] },
};

export const PAGE_SEO = {
  home: {
    title: 'Woodland Hills Instruments, Repairs & Music Tools',
    description:
      'Shop guitars, violins and strings. Learn and create music worldwide with Sattari. Ask about guitar restringing in Woodland Hills; visits by appointment.',
    url: `${SITE_ORIGIN}/`,
    image: '/images/home/sattari-instruments-hero.jpg',
    imageWidth: 1536,
    imageHeight: 1024,
  },
  about: {
    title: 'Our Story | Instruments, Repairs & Music Tools',
    description:
      'Meet Sattari Music and founder Mohammad Sattari. A California music company connecting instruments, online learning, music creation and local repair services.',
    url: `${SITE_ORIGIN}/about`,
  },
  founder: {
    title: 'Mohammad Sattari | Drummer & Live Drum Recording',
    description:
      'Mohammad Sattari, founder of Sattari Music, has 50 years of drumming experience worldwide. Ask about live drum recording over your tracks in Woodland Hills.',
    url: `${SITE_ORIGIN}/mohammad-sattari`,
  },
  shop: {
    title: 'Buy Guitars, Violins, Drum Gear & Accessories Online',
    description:
      'Shop guitars, basses, violins, violin strings and drum gear online. Compare models and prices or arrange an instrument appointment in Woodland Hills.',
    url: `${SITE_ORIGIN}/shop`,
  },
  services: {
    title: 'Repairs, Rentals & Music Lessons | Woodland Hills',
    description:
      'Ask about guitar restringing, violin and instrument repair, rentals, lessons and rehearsal space at Sattari Music in Woodland Hills. Confirm scope and availability.',
    url: `${SITE_ORIGIN}/services`,
  },
  repair: {
    title: 'Instrument Repair, Restoration & Setup | Los Angeles',
    description: `Restore an old instrument, customize your guitar or get it adjusted at Sattari in Woodland Hills, by appointment. Guitar restringing is $${guitarStringPricing.standardInstalled} with strings and labor.`,
    url: `${SITE_ORIGIN}/services/instrument-repair-los-angeles`,
  },
  hub: {
    title: 'Online Music Tools | Learn, Create & Separate',
    description:
      'Learn guitar, create in Sattari Songboard, separate vocals and instruments, or explore experimental browser music tools. Sattari Hub connects your next music session.',
    url: `${SITE_ORIGIN}/hub`,
    image: '/images/tools/studio.jpg',
    imageWidth: 1920,
    imageHeight: 1080,
  },
  separator: {
    title: 'Free AI Stem Separator & Vocal Remover',
    description:
      'Separate vocals, drums, bass and instruments in your browser. Free batch stem separation, song key and BPM estimates, WAV downloads. No sign-in.',
    url: `${SITE_ORIGIN}/stem-separator`,
    image: '/images/tools/separator.jpg',
    imageWidth: 1440,
    imageHeight: 1131,
  },
  studio: {
    title: 'Songboard: Online Music Studio & Browser DAW | Sattari',
    description:
      'Create and remix with Sattari Songboard in your browser: four decks, instant-access stem controls, recording, MIDI instruments, arrangement and WAV export.',
    url: `${SITE_ORIGIN}/studio`,
    image: '/images/tools/studio.jpg',
    imageWidth: 1920,
    imageHeight: 1080,
  },
  learn: {
    title: 'Learn Guitar Online | Songs, Tabs & Practice',
    description:
      'Learn guitar online with beginner lessons, guided songs, chords, tabs and microphone feedback. Practice one phrase at a time with Sattari Learn.',
    url: `${SITE_ORIGIN}/learn`,
    image: '/images/tools/learn-guitar.jpg',
    imageWidth: 1280,
    imageHeight: 900,
  },
};

export const CATEGORY_LOCAL_HELP = {
  cymbals: {
    title: 'Choose cymbals with local support',
    copy: 'A hi-hat, crash and splash have different jobs in a kit. Share your playing style and current setup with our Woodland Hills team before choosing your next cymbal.',
    links: [
      { label: 'How to choose your first cymbals', to: '/guides/choose-your-first-cymbals' },
      { label: 'Woodland Hills drum shop', to: '/woodland-hills-drum-shop' },
      { label: 'Instrument repair and tuning', to: '/services/instrument-repair-los-angeles' },
    ],
  },
  sticks: {
    title: 'Find your next pair of sticks',
    copy: 'Compare wood, tip and size on each listing. Our Woodland Hills shop can help with questions about sticks for practice, rehearsals and your current kit.',
    links: [
      { label: 'Drumstick guide for beginners', to: '/guides/drumsticks-for-beginners' },
      { label: 'Drum gear in Woodland Hills', to: '/woodland-hills-drum-shop' },
      { label: 'Practice pads and accessories', to: '/shop/essentials' },
    ],
  },
  essentials: {
    title: 'Complete your practice setup',
    copy: 'Check pad dimensions, accessory compatibility and what is included before ordering. Need help with a part or setup issue? Send the instrument model and a description to our Woodland Hills team.',
    links: [
      { label: 'How to choose a practice drum pad', to: '/guides/choose-a-practice-drum-pad' },
      { label: 'Local drum shop', to: '/woodland-hills-drum-shop' },
      { label: 'Repair and setup inquiries', to: '/services/instrument-repair-los-angeles' },
    ],
  },
  violins: {
    title: 'Violin guidance near Encino',
    copy: "Shopping for your first violin or comparing acoustic and electric models? Start with your teacher's size requirements, playing goals and budget. Our shop is in Woodland Hills and serves Encino musicians.",
    links: [
      {
        label: 'How to choose a violin for beginners',
        to: '/guides/choose-a-violin-for-beginners',
      },
      { label: 'Violin strings in Woodland Hills', to: '/violin-strings-woodland-hills' },
      { label: 'Online violin tuner', to: '/tuner/violin' },
      {
        label: 'Violin restringing and string fitting',
        to: '/services/violin-restringing-woodland-hills',
      },
      { label: 'Choosing a violin near Encino', to: '/encino-violin-shop' },
      { label: 'Violin repair and setup', to: '/services/violin-repair-los-angeles' },
    ],
  },
  'guitar-bass': {
    title: 'Guitar and bass support in Woodland Hills',
    copy: "Compare each instrument's specifications, then ask about fit, feel or setup before arranging a visit. We also take string, tuning and playability inquiries for instruments you already own.",
    links: [
      {
        label: 'How to choose a beginner acoustic guitar',
        to: '/guides/choose-a-beginner-acoustic-guitar',
      },
      { label: 'Guitar and bass setup', to: '/services/guitar-setup-los-angeles' },
      { label: 'Electric and acoustic guitar strings', to: '/guitar-strings-woodland-hills' },
      {
        label: 'Guitar restringing and string replacement',
        to: '/services/guitar-restringing-woodland-hills',
      },
      {
        label: 'Broken-string help for guitar and bass',
        to: '/services/string-replacement-woodland-hills',
      },
      { label: 'Online guitar tuner', to: '/tuner/guitar' },
      { label: 'Four- and five-string bass tuner', to: '/tuner/bass' },
      { label: 'Music store near Calabasas', to: '/calabasas-music-store' },
    ],
  },
  all: {
    title: 'Shop online or plan a local visit',
    copy: 'Sattari Music is based at 4881 Topanga Canyon Blvd #202 in Woodland Hills. Shop visits are by appointment only. Call to arrange your visit and confirm in-store availability.',
    links: [
      { label: 'Visit our Woodland Hills music store', to: '/woodland-hills-music-store' },
      { label: 'Repairs, rentals and lessons', to: '/services' },
    ],
  },
};

export const CATEGORY_SEO = {
  cymbals: {
    title: 'Shop Cymbals, Hi-Hats, Splashes & Effects Online',
    description:
      'Explore Sattari Pirouz cymbals, hi-hats, splashes and effects cymbals. Shop drum gear online and ask our California team for help choosing your next sound.',
  },
  sticks: {
    title: 'Buy Drumsticks Online | Hickory, Maple & Bundles',
    description:
      'Shop Sattari hickory and maple drumsticks, 5A and 7A options, nylon tips and bundles. Find your next pair for practice, rehearsals and live performance.',
  },
  essentials: {
    title: 'Drum Practice Pads, Bags & Music Accessories',
    description:
      'Find drum practice pads, cymbal felts, stick bags and percussion accessories. Browse Sattari online or ask our Woodland Hills team what fits your setup.',
  },
  // The one violins page in search results: /shop/violins-los-angeles
  // canonicalizes here.
  violins: {
    title: 'Acoustic & Electric Violins for Sale in Woodland Hills',
    description:
      'Compare acoustic and electric violins by size, price, bow and case. Shop violins and accessories online or arrange a Woodland Hills visit to try a model.',
  },
  'guitar-bass': {
    title: 'Guitars for Sale in Woodland Hills | Acoustic, Electric & Bass',
    description:
      'Compare steel-string acoustics, nylon-string classical guitars, electric guitars and five-string basses. Check prices online or arrange a Woodland Hills visit.',
  },
  all: {
    title: 'All Instruments & Accessories | Sattari Catalog',
    description:
      'Browse the complete Sattari Music catalog: cymbals, sticks, violins, guitars, bass and accessories. Shop online with support from Woodland Hills, California.',
  },
};

export function breadcrumbSchema(items) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map(({ name, path }, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name,
      item: canonicalUrl(path),
    })),
  };
}

// Describes a browser tool's page. It is deliberately a WebPage about the tool,
// not a SoftwareApplication/WebApplication: Google only accepts app markup with
// a price offer plus ratings or reviews, which a free tool page does not have
// (and ratings must never be made up), so the app markup was flagged invalid.
export function musicToolSchema(key, features) {
  const page = PAGE_SEO[key];
  const name =
    key === 'separator'
      ? 'Sattari Stem Separator'
      : `Sattari ${key === 'studio' ? 'Studio' : 'Learn'}`;
  return {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    '@id': `${page.url}#webpage`,
    url: page.url,
    name,
    description: page.description,
    isAccessibleForFree: true,
    inLanguage: 'en-US',
    isPartOf: { '@id': websiteSchema['@id'] },
    keywords: features.join(', '),
    primaryImageOfPage: {
      '@type': 'ImageObject',
      url: absoluteUrl(page.image),
    },
    about: {
      '@type': 'Thing',
      name,
      description: 'Runs in the web browser. JavaScript and Web Audio support required.',
    },
    significantLink: absoluteUrl(`/tools/${key === 'separator' ? 'stem-separator' : key}`),
    publisher: { '@id': organizationSchema['@id'] },
  };
}
