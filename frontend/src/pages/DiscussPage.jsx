import { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { MessageSquare, ArrowBigUp, Plus, Send, X } from 'lucide-react';
import { api } from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { LoadingSpinner, ConfigNotice } from '../components/Badges.jsx';

export function DiscussPage() {
  const [searchParams] = useSearchParams();
  const problemFilter = searchParams.get('problem') || '';
  const { user } = useAuth();

  const [posts, setPosts] = useState([]);
  const [dbConnected, setDbConnected] = useState(true);
  const [loading, setLoading] = useState(true);
  const [sort, setSort] = useState('recent');
  const [category, setCategory] = useState('All');

  const [showCreate, setShowCreate] = useState(false);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [postCategory, setPostCategory] = useState('Question');
  const [activePost, setActivePost] = useState(null);
  const [comments, setComments] = useState([]);
  const [replyText, setReplyText] = useState('');
  const [error, setError] = useState('');

  const loadPosts = () => {
    setLoading(true);
    setError('');
    const qs = new URLSearchParams({ sort, category });
    if (problemFilter) qs.set('problemSlug', problemFilter);
    api
      .get(`/discussions?${qs}`)
      .then((d) => {
        setPosts(d.discussions || []);
        setDbConnected(d.databaseConnected !== false);
      })
      .catch((err) => setError(err.message || 'Failed to load discussions.'))
      .finally(() => setLoading(false));
  };

  useEffect(loadPosts, [sort, category, problemFilter]);

  const handleCreate = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await api.post('/discussions', {
        title,
        content,
        category: postCategory,
        problemSlug: problemFilter || null,
      });
      setTitle('');
      setContent('');
      setShowCreate(false);
      loadPosts();
    } catch (err) {
      setError(err.message);
    }
  };

  const openPost = async (id) => {
    try {
      const res = await api.get(`/discussions/${id}`);
      setActivePost(res.discussion);
      setComments(res.comments || []);
    } catch {
      // ignore
    }
  };

  const handleVote = async (targetType, targetId, value) => {
    if (!user) {
      setError('Please sign in to vote on discussions and replies.');
      return;
    }
    try {
      const res = await api.post('/discussions/vote', { targetType, targetId, value });
      if (targetType === 'discussion') {
        setPosts((prev) => prev.map((p) => (p.id === targetId ? { ...p, upvotes_count: res.upvotes_count } : p)));
        if (activePost?.id === targetId) setActivePost((prev) => ({ ...prev, upvotes_count: res.upvotes_count }));
      } else {
        setComments((prev) => prev.map((c) => (c.id === targetId ? { ...c, upvotes_count: res.upvotes_count } : c)));
      }
    } catch (err) {
      setError(err.message || 'Failed to register vote.');
    }
  };

  const handleReply = async (e) => {
    e.preventDefault();
    if (!replyText.trim() || !activePost) return;
    try {
      const res = await api.post(`/discussions/${activePost.id}/comments`, { content: replyText });
      setComments((prev) => [...prev, res.comment]);
      setPosts((prev) =>
        prev.map((p) => (p.id === activePost.id ? { ...p, comments_count: (p.comments_count || 0) + 1 } : p))
      );
      setReplyText('');
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">Discussion Forum</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">
            {problemFilter ? `Discussions for problem: ${problemFilter}` : 'Ask questions, share tips, and review solutions.'}
          </p>
        </div>
        {user && dbConnected && (
          <button onClick={() => setShowCreate((v) => !v)} className="btn-primary">
            <Plus className="w-4 h-4" /> New Discussion
          </button>
        )}
      </div>

      {!dbConnected && (
        <ConfigNotice
          title="Database not connected"
          message="Set MONGODB_URI in backend/.env to create discussions, post replies, and vote on helpful solutions."
        />
      )}

      {showCreate && (
        <form onSubmit={handleCreate} className="card p-6 space-y-4">
          <h2 className="font-bold">Start a Discussion</h2>
          {error && <div className="text-sm text-rose-500">{error}</div>}
          <input required value={title} onChange={(e) => setTitle(e.target.value)} className="input-field" placeholder="Discussion title" />
          <select value={postCategory} onChange={(e) => setPostCategory(e.target.value)} className="input-field">
            <option>Question</option>
            <option>Solution</option>
            <option>Tip</option>
            <option>General</option>
          </select>
          <textarea required rows={4} value={content} onChange={(e) => setContent(e.target.value)} className="input-field" placeholder="Write your question, approach, or code explanation..." />
          <div className="flex gap-2 justify-end">
            <button type="button" onClick={() => setShowCreate(false)} className="btn-secondary">Cancel</button>
            <button type="submit" className="btn-primary">Publish</button>
          </div>
        </form>
      )}

      <div className="flex flex-wrap gap-2">
        <select value={category} onChange={(e) => setCategory(e.target.value)} className="input-field w-auto py-2">
          <option value="All">All Categories</option>
          <option value="Question">Question</option>
          <option value="Solution">Solution</option>
          <option value="Tip">Tip</option>
          <option value="General">General</option>
        </select>
        <select value={sort} onChange={(e) => setSort(e.target.value)} className="input-field w-auto py-2">
          <option value="recent">Newest</option>
          <option value="votes">Most Upvoted</option>
          <option value="comments">Most Discussed</option>
        </select>
      </div>

      {!showCreate && error && (
        <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-500 text-sm">{error}</div>
      )}

      {loading ? (
        <LoadingSpinner label="Loading discussions..." />
      ) : posts.length === 0 ? (
        <div className="card p-12 text-center text-slate-500">
          <MessageSquare className="w-10 h-10 mx-auto mb-3 opacity-40" />
          <p>No discussions posted yet. Be the first to start a conversation!</p>
        </div>
      ) : (
        <div className="space-y-3">
          {posts.map((p) => (
            <div key={p.id} className="card p-5 flex items-start gap-4 hover:border-indigo-500/40 transition">
              <button
                onClick={() => handleVote('discussion', p.id, 1)}
                className="flex flex-col items-center px-2 py-1 rounded-lg bg-slate-100 dark:bg-slate-900 text-slate-500 hover:text-indigo-500 transition"
              >
                <ArrowBigUp className="w-5 h-5" />
                <span className="text-xs font-bold">{p.upvotes_count}</span>
              </button>
              <div className="flex-1 min-w-0">
                <button onClick={() => openPost(p.id)} className="text-left font-bold text-base hover:text-indigo-500 transition">
                  {p.title}
                </button>
                <div className="flex flex-wrap items-center gap-3 mt-1.5 text-xs text-slate-500">
                  <span className="px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-500 font-semibold">{p.category}</span>
                  <span>@{p.profiles?.username}</span>
                  {p.problems?.slug && (
                    <Link to={`/problems/${p.problems.slug}`} className="text-indigo-500 hover:underline">{p.problems.title}</Link>
                  )}
                  <span className="inline-flex items-center gap-1"><MessageSquare className="w-3.5 h-3.5" /> {p.comments_count}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {activePost && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="card max-w-3xl w-full max-h-[85vh] flex flex-col overflow-hidden">
            <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <h2 className="font-bold truncate pr-4">{activePost.title}</h2>
              <button onClick={() => setActivePost(null)} className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 overflow-y-auto space-y-5">
              <p className="text-sm whitespace-pre-line">{activePost.content}</p>
              <hr className="border-slate-200 dark:border-slate-800" />
              <h3 className="font-bold text-sm">Replies ({comments.length})</h3>
              <div className="space-y-3">
                {comments.map((c) => (
                  <div key={c.id} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900 flex items-start gap-3">
                    <button onClick={() => handleVote('comment', c.id, 1)} className="text-xs text-slate-500 hover:text-indigo-500 flex flex-col items-center">
                      <ArrowBigUp className="w-4 h-4" />{c.upvotes_count}
                    </button>
                    <div className="flex-1 text-sm">
                      <div className="text-xs font-semibold text-indigo-500 mb-0.5">@{c.profiles?.username}</div>
                      <p className="whitespace-pre-line">{c.content}</p>
                    </div>
                  </div>
                ))}
              </div>
              {user && (
                <form onSubmit={handleReply} className="flex gap-2">
                  <input value={replyText} onChange={(e) => setReplyText(e.target.value)} className="input-field" placeholder="Write a reply..." />
                  <button type="submit" className="btn-primary px-4"><Send className="w-4 h-4" /></button>
                </form>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
