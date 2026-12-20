import { useState } from 'react';
import { api } from '../api';

// Text, image, or both: only one is required
export default function CreatePost({ user, onCreated }) {
  const [text, setText] = useState('');
  const [file, setFile] = useState(null);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (!text.trim() && !file) return setErr('Write something or add an image');
    setBusy(true); setErr('');
    try {
      const form = new FormData();
      form.append('text', text);
      if (file) form.append('image', file);
      onCreated(await api('/api/posts', { method: 'POST', form }));
      setText(''); setFile(null);
    } catch (e2) { setErr(e2.message); } finally { setBusy(false); }
  };

  return (
    <form className="card create" onSubmit={submit}>
      <div className="row"><div className="avatar">{user.username[0].toUpperCase()}</div>
        <textarea placeholder={`What's on your mind, ${user.username}?`} value={text} maxLength={1000} onChange={(e) => setText(e.target.value)} rows={2} />
      </div>
      {file && <div className="preview"><img src={URL.createObjectURL(file)} alt="preview" /><button type="button" className="link" onClick={() => setFile(null)}>Remove</button></div>}
      {err && <div className="error">{err}</div>}
      <div className="row between">
        <label className="link">📷 Add image<input hidden type="file" accept="image/*" onChange={(e) => setFile(e.target.files[0] || null)} /></label>
        <button className="btn small" disabled={busy}>{busy ? 'Posting…' : 'Post'}</button>
      </div>
    </form>
  );
}
