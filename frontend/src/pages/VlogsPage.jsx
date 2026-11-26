import { useState } from 'react';
import phoneImg from '../assets/telefon nou.png';
import VlogPlayerModal from '../components/VlogPlayerModal';
import './VlogsPage.css';

const VLOG_LIST = [
  {
    id: 1,
    title: 'ASSESMENT CENTER VLOG IT #1',
    description: 'Highlights de la sedinta si assessment center IT!',
    likes: 100,
    views: 200,
    tags: ['IT', 'SEDINTA'],
  },
  {
    id: 2,
    title: 'EVRIKA VLOG IT#2',
    description: 'Momente tari de la evenimentul Evrika!',
    likes: 30,
    views: 200,
    tags: ['IT'],
  },
  {
    id: 3,
    title: 'TITLTUTTL VLOG IT#2',
    description: 'Vlog IT episodul 2!',
    likes: 30,
    views: 200,
    tags: ['IT'],
  },
  {
    id: 4,
    title: 'EVRIKA VLOG IT#2',
    description: 'Backstage Evrika!',
    likes: 30,
    views: 200,
    tags: ['IT'],
  },
];

const MOST_LIKED = [
  {
    id: 101,
    title: 'RAFFA & HAMPI VS USAIN BOLT VLOG IT #66',
    description: 'Cursa anului din departamentul IT!',
    likes: 300,
    views: 1000,
    tags: ['IT', 'SPORT', 'Raffa', 'Hampi'],
  },
  {
    id: 102,
    title: 'RAFFA & HAMPI VS USAIN BOLT VLOG IT #66',
    description: 'Cursa anului din departamentul IT!',
    likes: 300,
    views: 1000,
    tags: ['IT', 'SPORT'],
  },
];

function VlogCard({ vlog, onSelect }) {
  return (
    <article className="vlog-card" onClick={() => onSelect(vlog)}>
      <div className="vlog-thumb">
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#222" strokeWidth="1.6">
          <polygon points="6,4 20,12 6,20" />
        </svg>
      </div>
      <div className="vlog-card-header">
        <h3 className="vlog-card-title">{vlog.title}</h3>
        <span className="vlog-likes">
          <span className="vlog-bulb" aria-hidden="true">💡</span>
          <span>{vlog.likes}</span>
        </span>
      </div>
      <p className="vlog-views">{vlog.views} views</p>
      <div className="vlog-tags-row">
        <span className="vlog-tags-label">Tags:</span>
        {vlog.tags.map((tag) => (
          <span key={tag} className="vlog-tag-pill">
            {tag}
          </span>
        ))}
      </div>
    </article>
  );
}

export default function VlogsPage() {
  const [query, setQuery] = useState('');
  const [selectedVlog, setSelectedVlog] = useState(null);

  const filteredVlogs = VLOG_LIST.filter(
    (v) =>
      v.title.toLowerCase().includes(query.toLowerCase()) ||
      v.tags.some((t) => t.toLowerCase().includes(query.toLowerCase()))
  );

  return (
    <main className="vlogs-page">
      <div className="vlogs-bg-phone-wrap">
        <img src={phoneImg} alt="" className="vlogs-bg-phone" />
      </div>

      <div className="vlogs-search-bar-wrap">
        <div className="vlogs-search-bar">
          <input
            type="text"
            placeholder="Search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#222" strokeWidth="2">
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
        </div>
      </div>

      <div className="vlogs-columns">
        <section className="vlogs-main-panel">
          <h1 className="vlogs-panel-title">VLOGURI IT</h1>
          <div className="vlogs-filter-row">
            <button type="button" className="vlogs-filter-btn">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                <path d="M3 4h18l-7 8v6l-4 2v-8L3 4z" />
              </svg>
              <span>Filters</span>
            </button>
          </div>
          <div className="vlogs-grid">
            {filteredVlogs.map((vlog) => (
              <VlogCard key={vlog.id} vlog={vlog} onSelect={setSelectedVlog} />
            ))}
          </div>
        </section>

        <aside className="vlogs-liked-panel">
          <h2 className="vlogs-liked-title">MOST LIKED</h2>
          <div className="vlogs-liked-list">
            {MOST_LIKED.map((vlog) => (
              <VlogCard key={vlog.id} vlog={vlog} onSelect={setSelectedVlog} />
            ))}
          </div>
        </aside>
      </div>

      {selectedVlog && (
        <VlogPlayerModal vlog={selectedVlog} onClose={() => setSelectedVlog(null)} />
      )}
    </main>
  );
}
