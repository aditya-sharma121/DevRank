import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Search, Star, CheckCircle2, Circle, Flame } from 'lucide-react';
import { api } from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { DifficultyBadge, LoadingSpinner, ConfigNotice } from '../components/Badges.jsx';

export function ProblemsPage() {
  const { user } = useAuth();
  const [problems, setProblems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [daily, setDaily] = useState(null);
  const [dbConnected, setDbConnected] = useState(true);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [search, setSearch] = useState('');
  const [difficulty, setDifficulty] = useState('All');
  const [category, setCategory] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [sort, setSort] = useState('difficulty');

  const fetchProblems = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const qs = new URLSearchParams({
        search,
        difficulty,
        category,
        status: statusFilter,
        sort,
      });
      const data = await api.get(`/problems?${qs}`);
      setProblems(data.problems || []);
      setCategories(data.categories || []);
      setDbConnected(data.databaseConnected !== false);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [search, difficulty, category, statusFilter, sort]);

  useEffect(() => {
    fetchProblems();
  }, [fetchProblems]);

  useEffect(() => {
    api.get('/problems/daily').then(setDaily).catch(() => {});
  }, []);

  const toggleFav = async (slug) => {
    if (!user || !dbConnected) return;
    try {
      const res = await api.post(`/problems/${slug}/favourite`);
      setProblems((prev) =>
        prev.map((p) => (p.slug === slug ? { ...p, is_favourite: res.isFavourite } : p))
      );
    } catch {
      // ignore
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6 animate-fade-in">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">Problem Set</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">
            {problems.length} original algorithmic challenges. Acceptance rates reflect real submissions only.
          </p>
        </div>
        {daily?.problem && (
          <Link
            to={`/problems/${daily.problem.slug}`}
            className="card px-4 py-3 flex items-center gap-3 hover:border-amber-500/40 transition"
          >
            <Flame className="w-5 h-5 text-amber-500 shrink-0" />
            <div className="text-xs">
              <div className="font-semibold text-amber-500">Daily Challenge (+{daily.bonusPoints} XP)</div>
              <div className="font-bold text-sm">{daily.problem.title}</div>
            </div>
          </Link>
        )}
      </div>

      {!dbConnected && (
        <ConfigNotice
          title="Showing built-in 30-problem catalog (Database not connected)"
          message="Connect Supabase in backend/.env and run database/005_seed_problems.sql to enable user progress, favourites, and persistent submissions."
        />
      )}

      {/* Filters */}
      <div className="card p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        <div className="relative lg:col-span-2">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by title, topic, or tag..."
            className="input-field pl-10"
          />
        </div>
        <select value={difficulty} onChange={(e) => setDifficulty(e.target.value)} className="input-field">
          <option value="All">All Difficulties</option>
          <option value="Easy">Easy</option>
          <option value="Medium">Medium</option>
          <option value="Hard">Hard</option>
        </select>
        <select value={category} onChange={(e) => setCategory(e.target.value)} className="input-field">
          <option value="All">All Topics</option>
          {categories.map((cat) => (
            <option key={cat} value={cat}>{cat}</option>
          ))}
        </select>
        <select value={sort} onChange={(e) => setSort(e.target.value)} className="input-field">
          <option value="difficulty">Sort: Difficulty</option>
          <option value="title">Sort: Title</option>
          <option value="points">Sort: Points</option>
          {dbConnected && <option value="acceptance">Sort: Acceptance</option>}
        </select>
      </div>

      {user && dbConnected && (
        <div className="flex flex-wrap gap-2">
          {['All', 'Solved', 'Attempted', 'Unsolved', 'Favourites'].map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition ${
                statusFilter === st
                  ? 'bg-indigo-600 text-white border-indigo-600'
                  : 'border-slate-200 dark:border-slate-800 hover:border-indigo-500/40'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      )}

      {error && (
        <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-500 text-sm">{error}</div>
      )}

      {loading ? (
        <LoadingSpinner label="Loading problems..." />
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 dark:bg-slate-900 text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800 text-xs uppercase tracking-wider">
                <tr>
                  <th className="py-3.5 px-4 text-left w-12">Status</th>
                  <th className="py-3.5 px-4 text-left">Title</th>
                  <th className="py-3.5 px-4 text-left hidden md:table-cell">Category</th>
                  <th className="py-3.5 px-4 text-left">Difficulty</th>
                  <th className="py-3.5 px-4 text-right hidden sm:table-cell">Points</th>
                  <th className="py-3.5 px-4 text-right hidden sm:table-cell">Acceptance</th>
                  {user && dbConnected && <th className="py-3.5 px-4 text-center w-12">Fav</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800/80">
                {problems.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-12 text-center text-slate-500">
                      No problems match your filters.
                    </td>
                  </tr>
                ) : (
                  problems.map((p) => (
                    <tr key={p.slug} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition">
                      <td className="py-3.5 px-4">
                        {p.user_status === 'Solved' ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                        ) : p.user_status === 'Attempted' ? (
                          <Circle className="w-4 h-4 text-amber-500" />
                        ) : (
                          <Circle className="w-4 h-4 text-slate-300 dark:text-slate-700" />
                        )}
                      </td>
                      <td className="py-3.5 px-4">
                        <Link to={`/problems/${p.slug}`} className="font-semibold hover:text-indigo-500 transition">
                          {p.title}
                        </Link>
                      </td>
                      <td className="py-3.5 px-4 text-slate-500 dark:text-slate-400 hidden md:table-cell">
                        {p.category}
                      </td>
                      <td className="py-3.5 px-4">
                        <DifficultyBadge difficulty={p.difficulty} />
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono text-xs hidden sm:table-cell">
                        {p.points}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono text-xs text-slate-500 dark:text-slate-400 hidden sm:table-cell">
                        {p.acceptance_rate !== null && p.acceptance_rate !== undefined ? `${p.acceptance_rate}%` : '—'}
                      </td>
                      {user && dbConnected && (
                        <td className="py-3.5 px-4 text-center">
                          <button onClick={() => toggleFav(p.slug)} className="text-slate-400 hover:text-amber-400 transition">
                            <Star className={`w-4 h-4 ${p.is_favourite ? 'fill-amber-400 text-amber-400' : ''}`} />
                          </button>
                        </td>
                      )}
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
