import { useRef, useState } from 'react';
import AuthLayout from '../components/AuthLayout';
import VlogPlayerModal from '../components/VlogPlayerModal';
import './ProfilePage.css';

const INITIAL_VLOGS = Array.from({ length: 6 }, (_, i) => ({
  id: i + 1,
  title: 'TITLUTITLUTITLUTITLU',
  description: 'adwadasdawdt',
  tags: ['NONE'],
  views: 15,
  likes: 99,
}));

export default function ProfilePage() {
  const [vlogs, setVlogs] = useState(INITIAL_VLOGS);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [menuVlog, setMenuVlog] = useState(null);
  const [activeVlog, setActiveVlog] = useState(null);

  const [videoName, setVideoName] = useState('');
  const [description, setDescription] = useState('');
  const [tags, setTags] = useState('');
  const [selectedFile, setSelectedFile] = useState('');
  const fileInputRef = useRef(null);

  const handlePostVlog = (e) => {
    e.preventDefault();
    if (!videoName.trim()) return;
    const parsedTags = tags
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    setVlogs((prev) => [
      {
        id: Date.now(),
        title: videoName.trim(),
        description: description.trim() || 'NONE',
        tags: parsedTags.length > 0 ? parsedTags : ['IT'],
        views: 0,
        likes: 0,
      },
      ...prev,
    ]);
    setVideoName('');
    setDescription('');
    setTags('');
    setSelectedFile('');
    setShowCreateModal(false);
  };

  const handleDeleteVlog = (id) => {
    setVlogs((prev) => prev.filter((v) => v.id !== id));
    setMenuVlog(null);
  };

  if (showCreateModal) {
    return (
      <AuthLayout>
        <form className="create-vlog-card" onSubmit={handlePostVlog}>
          <div className="create-vlog-dropzone">
            <input
              ref={fileInputRef}
              type="file"
              accept="video/*"
              hidden
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) setSelectedFile(file.name);
              }}
            />
            <button
              type="button"
              className="upload-video-btn"
              onClick={() => fileInputRef.current?.click()}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M21.44 11.05l-9.19 9.19a6 6 0 01-8.49-8.49l9.19-9.19a4 4 0 015.66 5.66l-9.2 9.19a2 2 0 01-2.83-2.83l8.49-8.48" />
              </svg>
              <span>{selectedFile || 'Upload video'}</span>
            </button>
          </div>

          <div className="create-vlog-form">
            <button
              type="button"
              className="create-vlog-close"
              aria-label="Close"
              onClick={() => setShowCreateModal(false)}
            >
              ✕
            </button>

            <div className="create-vlog-fields">
              <input
                type="text"
                className="create-vlog-input"
                placeholder="Video name:"
                value={videoName}
                onChange={(e) => setVideoName(e.target.value)}
              />
              <input
                type="text"
                className="create-vlog-input"
                placeholder="Description:"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
              <input
                type="text"
                className="create-vlog-input"
                placeholder="Tags:"
                value={tags}
                onChange={(e) => setTags(e.target.value)}
              />
            </div>

            <button type="submit" className="post-vlog-btn">
              Post vlog
            </button>
          </div>
        </form>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout>
      <section className="profile-card">
        <div className="profile-header">
          <div className="profile-avatar" title="Profile picture">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#322e33" strokeWidth="1.8">
              <path d="M23 19a2 2 0 01-2 2H3a2 2 0 01-2-2V8a2 2 0 012-2h4l2-3h6l2 3h4a2 2 0 012 2z" />
              <circle cx="12" cy="13" r="4" />
            </svg>
          </div>

          <div className="profile-info">
            <h1 className="profile-username">xXxL0rDm4k3rxXx</h1>
            <div className="profile-meta">
              <span>Subscribers : 678910123123</span>
              <button type="button" className="profile-pill-btn">
                Edit Profile
              </button>
            </div>
          </div>
        </div>

        <hr className="profile-divider" />

        <div className="profile-toolbar">
          <button
            type="button"
            className="profile-pill-btn"
            onClick={() => setShowCreateModal(true)}
          >
            Create Post
          </button>

          <h2 className="profile-section-title">My Vlogs</h2>

          <button type="button" className="profile-pill-btn">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
              <path d="M3 4h18l-7 8v6l-4 2v-8L3 4z" />
            </svg>
            <span>Filters</span>
          </button>
        </div>

        <div className="profile-vlogs-grid">
          {vlogs.map((vlog) => (
            <article key={vlog.id} className="profile-vlog-item">
              <div
                className="profile-vlog-thumb"
                onClick={() => setActiveVlog(vlog)}
              >
                <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#222" strokeWidth="1.6">
                  <polygon points="6,4 20,12 6,20" />
                </svg>
              </div>
              <div className="profile-vlog-title-row">
                <span className="profile-vlog-title">{vlog.title}</span>
                <button
                  type="button"
                  className="profile-vlog-menu"
                  aria-label="More options"
                  onClick={() => setMenuVlog(vlog)}
                >
                  ⋮
                </button>
              </div>
              <div className="profile-vlog-views">
                <span>▶</span>
                <span>{vlog.views}</span>
              </div>
            </article>
          ))}
        </div>

        {menuVlog && (
          <div className="profile-popup-backdrop" onClick={() => setMenuVlog(null)}>
            <div className="profile-vlog-popup" onClick={(e) => e.stopPropagation()}>
              <button
                type="button"
                className="profile-popup-close"
                aria-label="Close"
                onClick={() => setMenuVlog(null)}
              >
                ✕
              </button>

              <div className="profile-popup-body">
                <div
                  className="profile-popup-preview"
                  onClick={() => {
                    setActiveVlog(menuVlog);
                    setMenuVlog(null);
                  }}
                >
                  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#111" strokeWidth="1.6">
                    <polygon points="6,4 20,12 6,20" />
                  </svg>
                </div>

                <div className="profile-popup-details">
                  <div className="profile-popup-row">
                    <span className="profile-popup-label">Video name:</span>
                    <span className="profile-popup-value">{menuVlog.title}</span>
                  </div>
                  <div className="profile-popup-row">
                    <span className="profile-popup-label">Description:</span>
                    <span className="profile-popup-value">{menuVlog.description || 'NONE'}</span>
                  </div>
                  <div className="profile-popup-row">
                    <span className="profile-popup-label">Tags:</span>
                    <span className="profile-popup-value">
                      {menuVlog.tags?.join(', ') || 'NONE'}
                    </span>
                  </div>
                </div>
              </div>

              <div className="profile-popup-footer">
                <button
                  type="button"
                  className="delete-video-btn"
                  onClick={() => handleDeleteVlog(menuVlog.id)}
                >
                  Delete video
                </button>
              </div>
            </div>
          </div>
        )}
      </section>

      {activeVlog && (
        <VlogPlayerModal vlog={activeVlog} onClose={() => setActiveVlog(null)} />
      )}
    </AuthLayout>
  );
}
