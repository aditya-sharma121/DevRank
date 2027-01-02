import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Calendar, Clock, Trophy, CheckCircle2 } from 'lucide-react';
import { api } from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { LoadingSpinner, ConfigNotice, DifficultyBadge } from '../components/Badges.jsx';

export function ContestsPage() {
  const [contests, setContests] = useState([]);
  const [dbConnected, setDbConnected] = useState(true);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [tab, setTab] = useState('all');

  useEffect(() => {
    api
      .get('/contests')
      .then((d) => {
        setContests(d.contests || []);
        setDbConnected(d.databaseConnected !== false);
      })
      .catch((err) => setError(err.message || 'Failed to load contests.'))
      .finally(() => setLoading(false));
  }, []);

  const filtered = tab === 'all' ? contests : contests.filter((c) => c.status === tab);

  const badgeClass = (st) =>
    st === 'ongoing'
      ? 'bg-emerald-500/15 text-emerald-500 border-emerald-500/30'
      : st === 'upcoming'
        ? 'bg-blue-500/15 text-blue-500 border-blue-500/30'
        : 'bg-slate-500/15 text-slate-500 border-slate-500/30';

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">Coding Contests</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">
            Contests activate strictly based on their real configured schedule.
          </p>
        </div>
        <div className="flex gap-1.5">
          {['all', 'ongoing', 'upcoming', 'past'].map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize border transition ${
                tab === t ? 'bg-indigo-600 text-white border-indigo-600' : 'border-slate-200 dark:border-slate-800'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {!dbConnected && (
        <ConfigNotice
          title="Database not connected"
          message="Set MONGODB_URI in backend/.env and create contests in the Admin Panel to schedule live competitions."
        />
      )}

      {error && (
        <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-500 text-sm">{error}</div>
      )}

      {loading ? (
        <LoadingSpinner label="Loading contests..." />
      ) : filtered.length === 0 ? (
        <div className="card p-12 text-center text-slate-500">
          <Trophy className="w-10 h-10 mx-auto mb-3 opacity-40" />
          <p className="font-semibold">No {tab !== 'all' ? tab : ''} contests scheduled yet.</p>
          <p className="text-xs mt-1">Admins can create and publish contests from the Admin Panel.</p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-5">
          {filtered.map((c) => (
            <Link key={c.id} to={`/contests/${c.slug}`} className="card p-6 hover:border-indigo-500/50 transition space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold capitalize border ${badgeClass(c.status)}`}>
                  {c.status}
                </span>
                <span className="text-xs font-medium text-slate-500">{c.difficulty}</span>
              </div>
              <h2 className="text-xl font-bold">{c.title}</h2>
              {c.description && <p className="text-sm text-slate-500 dark:text-slate-400 line-clamp-2">{c.description}</p>}
              <div className="pt-2 flex flex-wrap gap-4 text-xs text-slate-500">
                <span className="inline-flex items-center gap-1"><Calendar className="w-3.5 h-3.5" /> {new Date(c.start_time).toLocaleString()}</span>
                <span className="inline-flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> Ends {new Date(c.end_time).toLocaleString()}</span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

export function ContestDetailsPage() {
  const { slug } = useParams();
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [countdown, setCountdown] = useState('');

  const load = () => {
    setLoading(true);
    api
      .get(`/contests/${slug}`)
      .then(setData)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(load, [slug]);

  useEffect(() => {
    if (!data?.contest) return;
    const tick = () => {
      const target =
        data.contest.status === 'upcoming'
          ? new Date(data.contest.start_time).getTime()
          : new Date(data.contest.end_time).getTime();
      const diff = target - Date.now();
      if (diff <= 0) {
        setCountdown('00h 00m 00s');
        return;
      }
      const h = Math.floor(diff / 3600000);
      const m = Math.floor((diff % 3600000) / 60000);
      const s = Math.floor((diff % 60000) / 1000);
      setCountdown(`${h}h ${m}m ${s}s`);
    };
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [data]);

  const handleRegister = async () => {
    try {
      await api.post(`/contests/${slug}/register`);
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  if (loading) return <LoadingSpinner label="Loading contest..." />;
  if (error || !data?.contest) {
    return <div className="max-w-lg mx-auto py-16 text-center text-rose-500">{error || 'Contest not found.'}</div>;
  }

  const { contest, problems, leaderboard } = data;
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6 animate-fade-in">
      <div className="card p-6 sm:p-8 flex flex-col md:flex-row justify-between gap-6">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-indigo-500">{contest.status}</span>
          <h1 className="text-3xl font-extrabold mt-1">{contest.title}</h1>
          <p className="text-slate-600 dark:text-slate-400 mt-2">{contest.description}</p>
          {contest.rules && <p className="text-xs text-slate-500 mt-3 whitespace-pre-line">{contest.rules}</p>}
        </div>
        <div className="text-left md:text-right shrink-0 space-y-3">
          {contest.status !== 'past' && (
            <div className="p-3 rounded-xl bg-slate-100 dark:bg-slate-900 font-mono text-lg font-bold">
              {contest.status === 'upcoming' ? 'Starts in: ' : 'Ends in: '}
              <span className="text-indigo-500">{countdown}</span>
            </div>
          )}
          {user && contest.status !== 'past' && (
            contest.is_registered ? (
              <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-500">
                <CheckCircle2 className="w-4 h-4" /> Registered
              </span>
            ) : (
              <button onClick={handleRegister} className="btn-primary">Register Now</button>
            )
          )}
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="card p-6">
          <h2 className="font-bold mb-4">Contest Problems</h2>
          {contest.status === 'upcoming' ? (
            <p className="text-sm text-slate-500">Problems will be unlocked automatically when the contest begins.</p>
          ) : problems.length === 0 ? (
            <p className="text-sm text-slate-500">No problems assigned to this contest yet.</p>
          ) : (
            <div className="space-y-2.5">
              {problems.map((p, idx) => (
                <Link
                  key={p.id}
                  to={`/problems/${p.slug}?contestId=${contest.id}`}
                  className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-900 hover:border-indigo-500/40 border border-transparent transition"
                >
                  <span className="font-semibold text-sm">{idx + 1}. {p.title}</span>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono text-indigo-500">{p.contest_points} pts</span>
                    <DifficultyBadge difficulty={p.difficulty} />
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        <div className="card p-6">
          <h2 className="font-bold mb-4">Contest Standings</h2>
          {leaderboard.length === 0 ? (
            <p className="text-sm text-slate-500">No participants ranked yet.</p>
          ) : (
            <table className="w-full text-sm">
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {leaderboard.map((row) => (
                  <tr key={row.rank}>
                    <td className="py-2 font-bold">#{row.rank}</td>
                    <td className="py-2 font-medium">@{row.profiles?.username}</td>
                    <td className="py-2 text-right font-mono text-indigo-500 font-bold">{row.score} pts</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
