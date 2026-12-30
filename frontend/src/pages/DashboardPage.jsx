import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, PieChart, Pie, Cell,
} from 'recharts';
import { Flame, Trophy, CheckCircle2, Zap, Target, Award } from 'lucide-react';
import { api } from '../services/api.js';
import { LoadingSpinner, VerdictBadge, DifficultyBadge } from '../components/Badges.jsx';

const PIE_COLORS = ['#10b981', '#f59e0b', '#f43f5e'];

export function DashboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get('/users/me/dashboard')
      .then(setData)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner label="Loading dashboard..." />;
  if (error) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12">
        <div className="card p-6 border-rose-500/30 text-rose-500 text-sm">{error}</div>
      </div>
    );
  }

  const { profile, stats, categoryBreakdown, recentActivity, badges } = data;
  const diffChart = [
    { name: 'Easy', value: stats.easySolved },
    { name: 'Medium', value: stats.mediumSolved },
    { name: 'Hard', value: stats.hardSolved },
  ];

  const statCards = [
    { label: 'Solved', value: `${stats.totalSolved} / ${stats.totalProblems}`, icon: CheckCircle2, color: 'text-emerald-500' },
    { label: 'Acceptance Rate', value: `${stats.acceptanceRate}%`, icon: Target, color: 'text-blue-500' },
    { label: 'Current Streak', value: `${stats.currentStreak} days`, icon: Flame, color: 'text-amber-500' },
    { label: 'Longest Streak', value: `${stats.longestStreak} days`, icon: Zap, color: 'text-purple-500' },
    { label: 'Total Points', value: stats.totalPoints, icon: Trophy, color: 'text-indigo-500' },
    { label: 'Level', value: `Lv. ${stats.level}`, icon: Award, color: 'text-cyan-500' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">
            Welcome, {profile?.full_name || profile?.username}
          </h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">
            All metrics are computed from your real submissions stored in PostgreSQL.
          </p>
        </div>
        <Link to="/problems" className="btn-primary">Solve Problems</Link>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {statCards.map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="card p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">{label}</span>
              <Icon className={`w-4 h-4 ${color}`} />
            </div>
            <div className="text-xl font-extrabold">{value}</div>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="card p-6">
          <h2 className="font-bold mb-4">Solved by Difficulty</h2>
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={diffChart} dataKey="value" nameKey="name" innerRadius={55} outerRadius={85} paddingAngle={4}>
                  {diffChart.map((entry, idx) => (
                    <Cell key={entry.name} fill={PIE_COLORS[idx]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex justify-center gap-6 text-xs font-semibold">
            <span className="text-emerald-500">Easy: {stats.easySolved}</span>
            <span className="text-amber-500">Medium: {stats.mediumSolved}</span>
            <span className="text-rose-500">Hard: {stats.hardSolved}</span>
          </div>
        </div>

        <div className="card p-6">
          <h2 className="font-bold mb-4">Solved by Topic</h2>
          {categoryBreakdown.length === 0 ? (
            <div className="h-60 flex items-center justify-center text-sm text-slate-500">
              Solve your first problem to see topic mastery.
            </div>
          ) : (
            <div className="h-60">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={categoryBreakdown}>
                  <XAxis dataKey="category" tick={{ fontSize: 11 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="solved" fill="#6366f1" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>

      {/* Badges & Recent Activity */}
      <div className="grid lg:grid-cols-3 gap-6">
        <div className="card p-6">
          <h2 className="font-bold mb-4">Earned Badges ({badges.length})</h2>
          {badges.length === 0 ? (
            <p className="text-sm text-slate-500">No badges earned yet. Solve your first challenge to unlock one!</p>
          ) : (
            <div className="space-y-3">
              {badges.map((b) => (
                <div key={b.id} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center gap-3">
                  <Award className="w-6 h-6 text-amber-500 shrink-0" />
                  <div>
                    <div className="font-bold text-sm">{b.name}</div>
                    <div className="text-xs text-slate-500">{b.description}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card p-6 lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold">Recent Submissions</h2>
            <Link to="/submissions" className="text-xs font-semibold text-indigo-500 hover:underline">View all →</Link>
          </div>
          {recentActivity.length === 0 ? (
            <p className="text-sm text-slate-500 py-8 text-center">No submissions yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                  {recentActivity.slice(0, 8).map((s) => (
                    <tr key={s.id}>
                      <td className="py-2.5 pr-3">
                        <Link to={`/problems/${s.problems?.slug}`} className="font-medium hover:text-indigo-500">
                          {s.problems?.title || 'Problem'}
                        </Link>
                      </td>
                      <td className="py-2.5 pr-3"><DifficultyBadge difficulty={s.problems?.difficulty || 'Easy'} /></td>
                      <td className="py-2.5 pr-3"><VerdictBadge status={s.status} /></td>
                      <td className="py-2.5 pr-3 text-xs font-mono text-slate-500 uppercase">{s.language}</td>
                      <td className="py-2.5 text-right text-xs text-slate-400">
                        {new Date(s.created_at).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
