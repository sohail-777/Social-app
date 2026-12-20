import { useState } from 'react';
import { api, API } from '../api';

const ago = (d) => {
  const s = (Date.now() - new Date(d)) / 1000;
  if (s < 60) return 'just now';
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  return new Date(d).toLocaleDateString();
};

export default function PostCard({ post, user, onUpdate }) {
  const [open, setOpen] = useState(false);
  const [comment, setComment] = useState('');
  const liked = post.likes.includes(user.username);

  // Optimistic like: update the UI instantly, then sync with the server response
  const like = async () => {
    onUpdate({ ...post, likes: liked ? post.likes.filter((u) => u !== user.username) : [...post.likes, user.username] });
    try { onUpdate(await api(`/api/posts/${post._id}/like`, { method: 'POST' })); } catch { onUpdate(post); }
  };

  const addComment = async (e) => {
    e.preventDefault();
    if (!comment.trim()) return;
    const text = comment; setComment('');
    try { onUpdate(await api(`/api/posts/${post._id}/comment`, { method: 'POST', body: { text } })); } catch { setComment(text); }
  };

  return (
    <article className="card post">
      <div className="row">
        <div className="avatar">{post.username[0].toUpperCase()}</div>
        <div><b>{post.username}</b><div className="muted small-text">{ago(post.createdAt)}</div></div>
      </div>
      {post.text && <p className="content">{post.text}</p>}
      {post.image && <img className="post-img" src={API + post.image} alt="post" loading="lazy" />}
      <div className="stats muted small-text" title={post.likes.join(', ')}>
        {post.likes.length} likes · {post.comments.length} comments
      </div>
      <div className="actions">
        <button className={liked ? 'act liked' : 'act'} onClick={like}>{liked ? '❤️' : '🤍'} Like</button>
        <button className="act" onClick={() => setOpen(!open)}>💬 Comment</button>
      </div>
      {open && (
        <div className="comments">
          {post.comments.map((c, i) => <div key={i} className="comment"><b>{c.username}</b> {c.text}</div>)}
          <form className="row" onSubmit={addComment}>
            <input placeholder="Write a comment…" value={comment} maxLength={500} onChange={(e) => setComment(e.target.value)} />
            <button className="btn small">Send</button>
          </form>
        </div>
      )}
    </article>
  );
}
