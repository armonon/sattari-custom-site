import { Link, useLocation } from 'react-router-dom';
import { Disc3, Piano } from 'lucide-react';
import { useHydrating } from '../../pages/useHydratedSearchParams';
import { SEO, StructuredData } from '../../utils/seo';
import { instrumentTunerPages } from '../../data/instrumentTunerPages';
import InstrumentTuner from './InstrumentTuner';
import '../audio/audioLabs.css';
import './keyBpm.css';

export default function LiveTunerPage() {
  const { state } = useLocation();
  const hydrating = useHydrating();
  const url = 'https://sattarimusic.com/tuner';
  return (
    <div className="alab-page" data-lab="keybpm">
      <SEO
        title="Live Instrument Tuner & Scale Player"
        url={url}
        description="Tune guitar, violin, bass and more with a free chromatic microphone tuner. Hear reference notes, adjust concert pitch and practice scales in your browser."
      />
      <StructuredData
        data={{
          '@context': 'https://schema.org',
          '@type': 'WebApplication',
          '@id': url + '#application',
          name: 'Sattari Live Instrument Tuner',
          url,
          applicationCategory: 'MusicApplication',
          operatingSystem: 'Web browser',
          isAccessibleForFree: true,
        }}
      />
      <div className="alab-shell alab-workspace live-tuner-shell">
        <nav className="kb-section-nav" aria-label="Music tools">
          <Link to="/studio/keybpm">
            <Disc3 size={16} aria-hidden="true" /> Song key &amp; BPM
          </Link>
          <a href="#scales">
            <Piano size={16} aria-hidden="true" /> Scales
          </a>
        </nav>
        <InstrumentTuner standalone songKey={hydrating ? null : state?.songKey} />
        <nav className="kb-instrument-guides" aria-label="Instrument tuning guides">
          <span>Instrument tuning guides</span>
          {instrumentTunerPages.map(({ slug, path, name }) => (
            <Link to={path} key={slug}>
              {name} tuner
            </Link>
          ))}
        </nav>
      </div>
    </div>
  );
}
