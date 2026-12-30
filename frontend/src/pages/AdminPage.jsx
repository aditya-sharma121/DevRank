import { useEffect, useState } from 'react';
import { Shield, Trash2, Plus, FlaskConical, Eye, EyeOff, Pencil, X, Check } from 'lucide-react';
import { api } from '../services/api.js';
import { LoadingSpinner, DifficultyBadge } from '../components/Badges.jsx';

const emptyTcForm = {
  input: '',
  expected_output: '',
  is_hidden: false,
  explanation: '',
  order_index: 0,
};

export function AdminPage() {
  const [tab, setTab] = useState('stats');
  const [stats, setStats] = useState(null);
  const [problems, setProblems] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  // Test cases manager state
  const [selectedProblemId, setSelectedProblemId] = useState('');
  const [testCases, setTestCases] = useState([]);
  const [tcLoading, setTcLoading] = useState(false);
  const [tcForm, setTcForm] = useState(emptyTcForm);
  const [editingTcId, setEditingTcId] = useState(null);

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
      const probList = pr.problems || [];
      setProblems(probList);
      setUsers(us.users || []);
      if (!selectedProblemId && probList.length > 0) {
        setSelectedProblemId(probList[0].id);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loadTestCases = async (problemId) => {
    if (!problemId) {
      setTestCases([]);
      return;
    }
    setTcLoading(true);
    setError('');
    try {
      const res = await api.get(`/admin/problems/${problemId}/test-cases`);
      setTestCases(res.testCases || []);
    } catch (err) {
      setError(err.message);
      setTestCases([]);
    } finally {
      setTcLoading(false);
    }
  };

  useEffect(() => {
    if (tab === 'test-cases' && selectedProblemId) {
      loadTestCases(selectedProblemId);
    }
  }, [tab, selectedProblemId]);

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
      if (selectedProblemId === id) setSelectedProblemId('');
      loadAll();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleSaveTestCase = async (e) => {
    e.preventDefault();
    if (!selectedProblemId) return;
    setError('');
    setNotice('');
    const payload = {
      input: tcForm.input,
      expected_output: tcForm.expected_output,
      is_hidden: Boolean(tcForm.is_hidden),
      explanation: tcForm.explanation || '',
      order_index: Number.parseInt(tcForm.order_index, 10) || 0,
    };
    try {
      if (editingTcId) {
        await api.patch(`/admin/test-cases/${editingTcId}`, payload);
        setNotice('Test case updated.');
      } else {
        await api.post(`/admin/problems/${selectedProblemId}/test-cases`, payload);
        setNotice('Test case added.');
      }
      setTcForm(emptyTcForm);
      setEditingTcId(null);
      await loadTestCases(selectedProblemId);
    } catch (err) {
      setError(err.message);
    }
  };

  const startEditTestCase = (tc) => {
    setEditingTcId(tc.id);
    setTcForm({
      input: tc.input ?? '',
      expected_output: tc.expected_output ?? '',
      is_hidden: Boolean(tc.is_hidden),
      explanation: tc.explanation ?? '',
      order_index: tc.order_index ?? 0,
    });
  };

  const cancelEditTestCase = () => {
    setEditingTcId(null);
    setTcForm(emptyTcForm);
  };

  const handleDeleteTestCase = async (id) => {
    if (!window.confirm('Delete this test case permanently?')) return;
    setError('');
    setNotice('');
    try {
      await api.del(`/admin/test-cases/${id}`);
      setNotice('Test case deleted.');
      if (editingTcId === id) cancelEditTestCase();
      await loadTestCases(selectedProblemId);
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

  const visibleCount = testCases.filter((t) => !t.is_hidden).length;
  const hiddenCount = testCases.filter((t) => t.is_hidden).length;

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
        {[
          { key: 'stats', label: 'Stats' },
          { key: 'problems', label: 'Problems' },
          { key: 'test-cases', label: 'Test Cases' },
          { key: 'contests', label: 'Contests' },
          { key: 'users', label: 'Users' },
        ].map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`px-4 py-2 rounded-xl text-sm font-semibold border transition ${
              tab === t.key ? 'bg-indigo-600 text-white border-indigo-600' : 'border-slate-200 dark:border-slate-800'
            }`}
          >
            {t.label}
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
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <button
                        onClick={() => {
                          setSelectedProblemId(p.id);
                          setTab('test-cases');
                        }}
                        className="text-indigo-500 hover:bg-indigo-500/10 px-2.5 py-1.5 rounded-lg text-xs font-semibold mr-2 inline-flex items-center gap-1"
                      >
                        <FlaskConical className="w-3.5 h-3.5" /> Tests
                      </button>
                      <button onClick={() => handleDeleteProblem(p.id)} className="text-rose-500 hover:bg-rose-500/10 p-1.5 rounded-lg align-middle">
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

      {tab === 'test-cases' && (
        <div className="space-y-6">
          <div className="card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex-1 max-w-md">
              <label className="block text-xs font-semibold uppercase text-slate-500 mb-1.5">Select Problem</label>
              <select
                value={selectedProblemId}
                onChange={(e) => {
                  setSelectedProblemId(e.target.value);
                  cancelEditTestCase();
                }}
                className="input-field"
              >
                {problems.length === 0 && <option value="">No problems found</option>}
                {problems.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.title} ({p.difficulty})
                  </option>
                ))}
              </select>
            </div>
            <div className="flex items-center gap-3 text-xs font-semibold">
              <span className="px-3 py-1.5 rounded-lg bg-emerald-500/10 text-emerald-500 inline-flex items-center gap-1.5">
                <Eye className="w-3.5 h-3.5" /> {visibleCount} Visible
              </span>
              <span className="px-3 py-1.5 rounded-lg bg-purple-500/10 text-purple-400 inline-flex items-center gap-1.5">
                <EyeOff className="w-3.5 h-3.5" /> {hiddenCount} Hidden
              </span>
            </div>
          </div>

          {selectedProblemId && (
            <form onSubmit={handleSaveTestCase} className="card p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-bold flex items-center gap-2">
                  {editingTcId ? <Pencil className="w-4 h-4 text-amber-500" /> : <Plus className="w-4 h-4" />}
                  {editingTcId ? 'Edit Test Case' : 'Add Test Case'}
                </h2>
                {editingTcId && (
                  <button type="button" onClick={cancelEditTestCase} className="text-xs text-slate-500 hover:text-slate-300 inline-flex items-center gap-1">
                    <X className="w-3.5 h-3.5" /> Cancel edit
                  </button>
                )}
              </div>
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">stdin Input</label>
                  <textarea
                    required
                    rows={4}
                    value={tcForm.input}
                    onChange={(e) => setTcForm({ ...tcForm, input: e.target.value })}
                    className="input-field font-mono text-xs"
                    placeholder="e.g. 4 9\n2 7 11 15"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">Expected stdout Output</label>
                  <textarea
                    required
                    rows={4}
                    value={tcForm.expected_output}
                    onChange={(e) => setTcForm({ ...tcForm, expected_output: e.target.value })}
                    className="input-field font-mono text-xs"
                    placeholder="e.g. 0 1"
                  />
                </div>
              </div>
              <div className="grid sm:grid-cols-3 gap-4 items-end">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-500 mb-1">Explanation (optional, visible tests only)</label>
                  <input
                    value={tcForm.explanation}
                    onChange={(e) => setTcForm({ ...tcForm, explanation: e.target.value })}
                    className="input-field text-xs"
                    placeholder="Why this output is expected"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">Order Index</label>
                  <input
                    type="number"
                    min={0}
                    value={tcForm.order_index}
                    onChange={(e) => setTcForm({ ...tcForm, order_index: e.target.value })}
                    className="input-field text-xs font-mono"
                  />
                </div>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <label className="inline-flex items-center gap-2 text-sm font-medium cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={tcForm.is_hidden}
                    onChange={(e) => setTcForm({ ...tcForm, is_hidden: e.target.checked })}
                    className="w-4 h-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                  />
                  <span>Hidden test case (never exposed to users via API or RLS)</span>
                </label>
                <button type="submit" className="btn-primary">
                  {editingTcId ? <Check className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                  {editingTcId ? 'Update Test Case' : 'Save Test Case'}
                </button>
              </div>
            </form>
          )}

          <div className="card overflow-hidden">
            {tcLoading ? (
              <LoadingSpinner label="Loading test cases..." />
            ) : testCases.length === 0 ? (
              <div className="p-10 text-center text-sm text-slate-500">
                No test cases configured for this problem yet.
              </div>
            ) : (
              <div className="divide-y divide-slate-200 dark:divide-slate-800">
                {testCases.map((tc) => (
                  <div key={tc.id} className="p-4 space-y-3">
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5 text-xs font-semibold">
                        <span className="font-mono text-slate-500">#{tc.order_index}</span>
                        {tc.is_hidden ? (
                          <span className="px-2 py-0.5 rounded-full bg-purple-500/15 text-purple-400 inline-flex items-center gap-1">
                            <EyeOff className="w-3 h-3" /> Hidden
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-500 inline-flex items-center gap-1">
                            <Eye className="w-3 h-3" /> Visible
                          </span>
                        )}
                        {tc.explanation && <span className="text-slate-500 font-normal truncate max-w-md">{tc.explanation}</span>}
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          onClick={() => startEditTestCase(tc)}
                          className="p-1.5 rounded-lg text-amber-500 hover:bg-amber-500/10"
                          title="Edit test case"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteTestCase(tc.id)}
                          className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-500/10"
                          title="Delete test case"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                    <div className="grid sm:grid-cols-2 gap-3 text-xs font-mono">
                      <div>
                        <div className="text-slate-400 font-sans text-[11px] mb-1">Input</div>
                        <pre className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-900 overflow-x-auto whitespace-pre-wrap">{tc.input}</pre>
                      </div>
                      <div>
                        <div className="text-slate-400 font-sans text-[11px] mb-1">Expected Output</div>
                        <pre className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-900 overflow-x-auto whitespace-pre-wrap">{tc.expected_output}</pre>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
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
