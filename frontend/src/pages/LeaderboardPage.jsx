import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Trophy, Medal } from 'lucide-react';
import { api } from '../services/api.js';
import { LoadingSpinner, ConfigNotice } from '../components/Badges.jsx';

export function LeaderboardPage() {
  const [period, setPeriod] = useState('all');
  const [rows, setRows] = useState([]);
  const [dbConnected, setDbConnected] = useState(true);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    setError('');
    api
      .get(`/users/leaderboard?period=${period}`)
      .then((d) => {
        setRows(d.leaderboard || []);
        setDbConnected(d.databaseConnected !== false);
      })
      .catch((err) => {
        setRows([]);
        setError(err.message || 'Failed to load leaderboard.');
      })
      .finally(() => setLoading(false));
  }, [period]);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight flex items-center gap-2.5">
            <Trophy className="w-7 h-7 text-amber-500" /> Global Leaderboard
          </h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">
            Live rankings powered exclusively by real accepted submissions.
          </p>
        </div>
        <div className="flex gap-1.5 bg-slate-100 dark:bg-slate-900 p-1 rounded-xl border border-slate-200 dark:border-slate-800">
          {[
            ['daily', 'Daily'],
            ['weekly', 'Weekly'],
            ['monthly', 'Monthly'],
            ['all', 'All-Time'],
          ].map(([key, label]) => (
            <button
              key={key}
              onClick={() => setPeriod(key)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                period === key ? 'bg-indigo-600 text-white' : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {!dbConnected && (
        <ConfigNotice
          title="Database not connected"
          message="Set MONGODB_URI in backend/.env to display live developer rankings. DevRank never displays fake leaderboard users."
        />
      )}

      {error && (
        <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-500 text-sm">{error}</div>
      )}

      {loading ? (
        <LoadingSpinner label="Calculating rankings..." />
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 dark:bg-slate-900 text-xs uppercase text-slate-500 border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="py-3.5 px-4 text-left w-16">Rank</th>
                  <th className="py-3.5 px-4 text-left">Developer</th>
                  <th className="py-3.5 px-4 text-right">Points</th>
                  <th className="py-3.5 px-4 text-right">Solved</th>
                  <th className="py-3.5 px-4 text-right hidden sm:table-cell">Rating</th>
                  <th className="py-3.5 px-4 text-right hidden sm:table-cell">Level</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {rows.length === 0 ? (
                  <tr><td colSpan={6} className="py-12 text-center text-slate-500">No ranked submissions for this period yet.</td></tr>
                ) : (
                  rows.map((r) => (
                    <tr key={r.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                      <td className="py-3.5 px-4 font-extrabold">
                        {r.rank <= 3 ? (
                          <span className={`inline-flex items-center gap-1 ${r.rank === 1 ? 'text-amber-400' : r.rank === 2 ? 'text-slate-400' : 'text-orange-400'}`}>
                            <Medal className="w-4 h-4" /> #{r.rank}
                          </span>
                        ) : (
                          `#${r.rank}`
                        )}
                      </td>
                      <td className="py-3.5 px-4">
                        <Link to={`/profile/${r.username}`} className="flex items-center gap-3 hover:text-indigo-500 font-semibold">
                          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-600 to-purple-600 text-white flex items-center justify-center text-xs font-bold">
                            {(r.username || 'U')[0].toUpperCase()}
                          </div>
                          <span>@{r.username}</span>
                        </Link>
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono font-bold text-indigo-500">{r.total_points}</td>
                      <td className="py-3.5 px-4 text-right font-mono">{r.solved_count}</td>
                      <td className="py-3.5 px-4 text-right font-mono hidden sm:table-cell">{r.rating}</td>
                      <td className="py-3.5 px-4 text-right font-mono text-xs text-slate-500 hidden sm:table-cell">Lv. {r.level}</td>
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
