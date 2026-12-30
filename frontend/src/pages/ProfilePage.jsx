import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Award, Flame, Trophy, Globe, Github, Linkedin } from 'lucide-react';
import { api } from '../services/api.js';
import { LoadingSpinner, VerdictBadge } from '../components/Badges.jsx';

export function ProfilePage() {
  const { username } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    api
      .get(`/users/${username}`)
      .then(setData)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [username]);

  if (loading) return <LoadingSpinner label="Loading profile..." />;
  if (error || !data?.profile) {
    return (
      <div className="max-w-lg mx-auto py-20 text-center px-4">
        <p className="text-lg font-bold mb-2">{error || 'Profile not found.'}</p>
        <Link to="/leaderboard" className="btn-primary">View Leaderboard</Link>
      </div>
    );
  }

  const safeUrl = (url) => (url && /^https?:\/\//i.test(url) ? url : null);
  const { profile, badges, recentSubmissions } = data;
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-6 animate-fade-in">
      <div className="card p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center gap-6">
        <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-blue-600 to-purple-600 flex items-center justify-center text-white font-extrabold text-3xl shrink-0">
          {(profile.username || 'U')[0].toUpperCase()}
        </div>
        <div className="flex-1">
          <h1 className="text-2xl font-extrabold">{profile.full_name || profile.username}</h1>
          <p className="text-sm text-indigo-500 font-mono">@{profile.username} • Level {profile.level}</p>
          {profile.bio && <p className="text-sm text-slate-600 dark:text-slate-300 mt-2">{profile.bio}</p>}
          <div className="flex flex-wrap gap-4 mt-3 text-xs text-slate-500">
            {profile.country && <span>{profile.country}</span>}
            {safeUrl(profile.github_url) && <a href={safeUrl(profile.github_url)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 hover:text-indigo-500"><Github className="w-3.5 h-3.5" /> GitHub</a>}
            {safeUrl(profile.linkedin_url) && <a href={safeUrl(profile.linkedin_url)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 hover:text-indigo-500"><Linkedin className="w-3.5 h-3.5" /> LinkedIn</a>}
            {safeUrl(profile.website_url) && <a href={safeUrl(profile.website_url)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 hover:text-indigo-500"><Globe className="w-3.5 h-3.5" /> Website</a>}
          </div>
        </div>
        <div className="flex gap-4 text-center">
          <div>
            <div className="text-2xl font-extrabold text-indigo-500">{profile.total_points}</div>
            <div className="text-xs text-slate-500">Points</div>
          </div>
          <div>
            <div className="text-2xl font-extrabold">{profile.rating}</div>
            <div className="text-xs text-slate-500">Rating</div>
          </div>
        </div>
      </div>

      <div className="grid sm:grid-cols-4 gap-4">
        <div className="card p-4 text-center">
          <Trophy className="w-5 h-5 mx-auto text-emerald-500 mb-1" />
          <div className="text-xl font-extrabold">{profile.solved_count}</div>
          <div className="text-xs text-slate-500">Total Solved</div>
        </div>
        <div className="card p-4 text-center">
          <div className="text-xl font-extrabold text-emerald-500">{profile.easy_solved}</div>
          <div className="text-xs text-slate-500">Easy</div>
        </div>
        <div className="card p-4 text-center">
          <div className="text-xl font-extrabold text-amber-500">{profile.medium_solved}</div>
          <div className="text-xs text-slate-500">Medium</div>
        </div>
        <div className="card p-4 text-center">
          <Flame className="w-5 h-5 mx-auto text-amber-500 mb-1" />
          <div className="text-xl font-extrabold">{profile.longest_streak}</div>
          <div className="text-xs text-slate-500">Longest Streak</div>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="card p-6">
          <h2 className="font-bold mb-4">Badges ({badges.length})</h2>
          {badges.length === 0 ? (
            <p className="text-sm text-slate-500">No badges unlocked yet.</p>
          ) : (
            <div className="space-y-2.5">
              {badges.map((b) => (
                <div key={b.id} className="flex items-center gap-3 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-900">
                  <Award className="w-5 h-5 text-amber-500" />
                  <div>
                    <div className="text-sm font-semibold">{b.name}</div>
                    <div className="text-xs text-slate-500">{b.description}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
        <div className="card p-6">
          <h2 className="font-bold mb-4">Recent Activity</h2>
          {recentSubmissions.length === 0 ? (
            <p className="text-sm text-slate-500">No submissions recorded yet.</p>
          ) : (
            <div className="space-y-2.5">
              {recentSubmissions.map((s) => (
                <div key={s.id} className="flex items-center justify-between text-sm">
                  <Link to={`/problems/${s.problems?.slug}`} className="font-medium hover:text-indigo-500 truncate mr-2">
                    {s.problems?.title}
                  </Link>
                  <VerdictBadge status={s.status} />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
