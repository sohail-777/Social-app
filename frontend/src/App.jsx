import { useEffect, useState, useCallback } from 'react';
import { api } from './api';
import AuthForm from './components/AuthForm';
import CreatePost from './components/CreatePost';
import PostCard from './components/PostCard';

export default function App() {
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem('user') || 'null'));
  const [posts, setPosts] = useState([]);
  const [cursor, setCursor] = useState(null);
  const [loading, setLoading] = useState(false);
  const [loaded, setLoaded] = useState(false);

  // Cursor-based pagination: fetch 10 posts older than the last one we have
  const load = useCallback(async (next) => {
    setLoading(true);
    try {
      const q = next ? `&cursor=${encodeURIComponent(next)}` : '';
      const data = await api(`/api/posts?limit=10${q}`);
      setPosts((p) => (next ? [...p, ...data.posts] : data.posts));
      setCursor(data.nextCursor);
    } finally { setLoading(false); setLoaded(true); }
  }, []);

  useEffect(() => { if (user) load(); }, [user, load]);

  const onAuth = ({ token, user }) => {
    localStorage.setItem('token', token); localStorage.setItem('user', JSON.stringify(user)); setUser(user);
  };
  const logout = () => { localStorage.clear(); setUser(null); setPosts([]); setLoaded(false); };
  const update = (p) => setPosts((list) => list.map((x) => (x._id === p._id ? p : x)));

  if (!user) return <AuthForm onAuth={onAuth} />;

  return (
    <>
      <header className="topbar"><span>🪐 Social</span><button className="link light" onClick={logout}>Logout ({user.username})</button></header>
      <main className="feed">
        <CreatePost user={user} onCreated={(p) => setPosts([p, ...posts])} />
        {posts.map((p) => <PostCard key={p._id} post={p} user={user} onUpdate={update} />)}
        {loaded && !posts.length && <p className="muted center">No posts yet. Be the first!</p>}
        {cursor && <button className="btn load" disabled={loading} onClick={() => load(cursor)}>{loading ? 'Loading…' : 'Load more'}</button>}
        {loading && !posts.length && <p className="muted center">Loading feed…</p>}
      </main>
    </>
  );
}
