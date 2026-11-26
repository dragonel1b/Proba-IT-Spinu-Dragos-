import { useState } from 'react';
import './VlogPlayerModal.css';

export default function VlogPlayerModal({ vlog, onClose }) {
  const [likes, setLikes] = useState(vlog.likes ?? 99);
  const [liked, setLiked] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [comments, setComments] = useState(
    vlog.commentsList ?? [
      { id: 1, text: 'Super vlog! Abia astept urmatorul episod!' },
    ]
  );

  const toggleLike = () => {
    setLiked((prev) => {
      setLikes((count) => (prev ? count - 1 : count + 1));
      return !prev;
    });
  };

  const handleAddComment = (e) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    setComments((prev) => [{ id: Date.now(), text: commentText.trim() }, ...prev]);
    setCommentText('');
  };

  return (
    <div className="vlog-modal-overlay" onClick={onClose}>
      <div className="vlog-player-modal" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          className="vlog-player-close"
          aria-label="Close"
          onClick={onClose}
        >
          ✕
        </button>

        <div className="vlog-player-video">
          <svg width="46" height="46" viewBox="0 0 24 24" fill="none" stroke="#111" strokeWidth="1.6">
            <polygon points="6,4 20,12 6,20" />
          </svg>
        </div>

        <div className="vlog-player-header">
          <h2 className="vlog-player-title">{vlog.title}</h2>
          <button
            type="button"
            className={`vlog-player-like-btn ${liked ? 'liked' : ''}`}
            onClick={toggleLike}
          >
            <span aria-hidden="true">💡</span>
            <span>{likes}</span>
          </button>
        </div>

        <div className="vlog-player-meta">
          <span>{vlog.views ?? 500} views</span>
          <span>12h ago</span>
          <span>Tags:</span>
          <div className="vlog-player-tags">
            {(vlog.tags && vlog.tags.length > 0 ? vlog.tags : ['IT']).map((tag) => (
              <span key={tag} className="vlog-player-tag">
                {tag}
              </span>
            ))}
          </div>
        </div>

        <p className="vlog-player-description">
          {vlog.description || 'descriereDescriereeeeeeeeeeeeeeeeeeeeeeeeeeeee'}
        </p>

        <div className="vlog-player-comments">
          <p className="vlog-comments-count">{comments.length} Comments</p>
          <form onSubmit={handleAddComment}>
            <input
              type="text"
              className="vlog-comment-input"
              placeholder="Leave a comment..."
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
            />
          </form>
          <div className="vlog-comments-list">
            {comments.map((c) => (
              <p key={c.id} className="vlog-comment-item">
                {c.text}
              </p>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
