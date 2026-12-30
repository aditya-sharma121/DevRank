import { useEffect, useState } from 'react';
import { Shield, Trash2, Plus } from 'lucide-react';
import { api } from '../services/api.js';
import { LoadingSpinner, DifficultyBadge } from '../components/Badges.jsx';

export function AdminPage() {
  const [tab, setTab] = useState('stats');
  const [stats, setStats] = useState(null);
  const [problems, setProblems] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const [newProb, setNewProb] = useState({
    slug: '',
    title: '',
    description: '',
    difficulty: 'Easy',
    category: 'Arrays & Hashing',
    points: 10,
  });

  const [newContest, setNewContest] = useState({
    slug: '',
    title: '',
    description: '',
    difficulty: 'Mixed',
    start_time: '',
    end_time: '',
  });

  const loadAll = async () => {
    setLoading(true);
    setError('');
    try {
      const [st, pr, us] = await Promise.all([
        api.get('/admin/stats'),
        api.get('/admin/problems'),
        api.get('/admin/users'),
      ]);
      setStats(st.stats);
      setProblems(pr.problems || []);
      setUsers(us.users || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleAddProblem = async (e) => {
    e.preventDefault();
    setError('');
    setNotice('');
    try {
      await api.post('/admin/problems', { ...newProb, points: Number(newProb.points) });
      setNewProb({ slug: '', title: '', description: '', difficulty: 'Easy', category: 'Arrays & Hashing', points: 10 });
      setNotice('Problem created successfully.');
      loadAll();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDeleteProblem = async (id) => {
    if (!window.confirm('Delete this problem permanently?')) return;
    setError('');
    setNotice('');
    try {
      await api.del(`/admin/problems/${id}`);
      setNotice('Problem deleted.');
      loadAll();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleCreateContest = async (e) => {
    e.preventDefault();
    setError('');
    setNotice('');
    try {
      await api.post('/admin/contests', {
        ...newContest,
        start_time: new Date(newContest.start_time).toISOString(),
        end_time: new Date(newContest.end_time).toISOString(),
      });
      setNewContest({ slug: '', title: '', description: '', difficulty: 'Mixed', start_time: '', end_time: '' });
      setNotice('Contest published successfully.');
      loadAll();
    } catch (err) {
      setError(err.message);
    }
  };

  const toggleRole = async (u) => {
    setError('');
    setNotice('');
    try {
      const nextRole = u.role === 'admin' ? 'user' : 'admin';
      await api.patch(`/admin/users/${u.id}/role`, { role: nextRole });
      setNotice(`Updated @${u.username} to ${nextRole}.`);
      loadAll();
    } catch (err) {
      setError(err.message);
    }
  };

  if (loading) return <LoadingSpinner label="Loading admin console..." />;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-extrabold flex items-center gap-2">
            <Shield className="w-7 h-7 text-indigo-500" /> Admin Dashboard
          </h1>
          <p className="text-sm text-slate-500 mt-1">All actions are protected by server-side RBAC verification.</p>
        </div>
      </div>

      {error && <div className="p-4 rounded-xl bg-rose-500/10 text-rose-500 text-sm">{error}</div>}
      {notice && <div className="p-4 rounded-xl bg-emerald-500/10 text-emerald-500 text-sm">{notice}</div>}

      <div className="flex flex-wrap gap-2">
        {['stats', 'problems', 'contests', 'users'].map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-4 py-2 rounded-xl text-sm font-semibold capitalize border transition ${
              tab === t ? 'bg-indigo-600 text-white border-indigo-600' : 'border-slate-200 dark:border-slate-800'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {tab === 'stats' && stats && (
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          {Object.entries(stats).map(([k, v]) => (
            <div key={k} className="card p-5 text-center">
              <div className="text-3xl font-extrabold text-indigo-500">{v}</div>
              <div className="text-xs uppercase text-slate-500 mt-1">{k}</div>
            </div>
          ))}
        </div>
      )}

      {tab === 'problems' && (
        <div className="space-y-6">
          <form onSubmit={handleAddProblem} className="card p-6 space-y-4">
            <h2 className="font-bold flex items-center gap-2"><Plus className="w-4 h-4" /> Add Problem</h2>
            <div className="grid sm:grid-cols-2 gap-3">
              <input required placeholder="Slug (e.g. my-problem)" value={newProb.slug} onChange={(e) => setNewProb({ ...newProb, slug: e.target.value })} className="input-field" />
              <input required placeholder="Title" value={newProb.title} onChange={(e) => setNewProb({ ...newProb, title: e.target.value })} className="input-field" />
              <input required placeholder="Category" value={newProb.category} onChange={(e) => setNewProb({ ...newProb, category: e.target.value })} className="input-field" />
              <div className="flex gap-2">
                <select value={newProb.difficulty} onChange={(e) => setNewProb({ ...newProb, difficulty: e.target.value })} className="input-field">
                  <option>Easy</option>
                  <option>Medium</option>
                  <option>Hard</option>
                </select>
                <input type="number" value={newProb.points} onChange={(e) => setNewProb({ ...newProb, points: e.target.value })} className="input-field w-28" placeholder="Pts" />
              </div>
            </div>
            <textarea required rows={3} placeholder="Problem description" value={newProb.description} onChange={(e) => setNewProb({ ...newProb, description: e.target.value })} className="input-field" />
            <button type="submit" className="btn-primary">Create Problem</button>
          </form>

          <div className="card overflow-x-auto">
            <table className="w-full text-sm">
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {problems.map((p) => (
                  <tr key={p.id}>
                    <td className="py-3 px-4 font-semibold">{p.title}</td>
                    <td className="py-3 px-4"><DifficultyBadge difficulty={p.difficulty} /></td>
                    <td className="py-3 px-4 text-xs text-slate-500">{p.category}</td>
                    <td className="py-3 px-4 text-right">
                      <button onClick={() => handleDeleteProblem(p.id)} className="text-rose-500 hover:bg-rose-500/10 p-1.5 rounded-lg">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'contests' && (
        <form onSubmit={handleCreateContest} className="card p-6 space-y-4 max-w-2xl">
          <h2 className="font-bold">Schedule New Contest</h2>
          <div className="grid sm:grid-cols-2 gap-3">
            <input required placeholder="Slug (e.g. weekly-round-1)" value={newContest.slug} onChange={(e) => setNewContest({ ...newContest, slug: e.target.value })} className="input-field" />
            <input required placeholder="Contest Title" value={newContest.title} onChange={(e) => setNewContest({ ...newContest, title: e.target.value })} className="input-field" />
            <input required type="datetime-local" value={newContest.start_time} onChange={(e) => setNewContest({ ...newContest, start_time: e.target.value })} className="input-field" />
            <input required type="datetime-local" value={newContest.end_time} onChange={(e) => setNewContest({ ...newContest, end_time: e.target.value })} className="input-field" />
          </div>
          <textarea rows={3} placeholder="Description" value={newContest.description} onChange={(e) => setNewContest({ ...newContest, description: e.target.value })} className="input-field" />
          <button type="submit" className="btn-primary">Publish Contest</button>
        </form>
      )}

      {tab === 'users' && (
        <div className="card overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 dark:bg-slate-900 text-xs uppercase text-slate-500">
              <tr>
                <th className="py-3 px-4 text-left">Username</th>
                <th className="py-3 px-4 text-left">Role</th>
                <th className="py-3 px-4 text-right">Points</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {users.map((u) => (
                <tr key={u.id}>
                  <td className="py-3 px-4 font-semibold">@{u.username}</td>
                  <td className="py-3 px-4 uppercase text-xs font-bold text-indigo-500">{u.role}</td>
                  <td className="py-3 px-4 text-right font-mono">{u.total_points}</td>
                  <td className="py-3 px-4 text-right">
                    <button onClick={() => toggleRole(u)} className="btn-secondary py-1 px-3 text-xs">
                      Make {u.role === 'admin' ? 'User' : 'Admin'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
