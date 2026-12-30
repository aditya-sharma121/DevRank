import { Link } from 'react-router-dom';
import { DevRankLogo } from './Logo.jsx';

export function Footer() {
  return (
    <footer className="border-t border-slate-200 dark:border-slate-800/80 bg-white/50 dark:bg-slate-950/60 mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex flex-col sm:flex-row items-center gap-3">
          <DevRankLogo size={24} />
          <span className="text-xs text-slate-500 dark:text-slate-400">
            Practice. Compete. Improve.
          </span>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-5 text-xs font-medium text-slate-500 dark:text-slate-400">
          <Link to="/problems" className="hover:text-indigo-500 transition">Problems</Link>
          <Link to="/contests" className="hover:text-indigo-500 transition">Contests</Link>
          <Link to="/leaderboard" className="hover:text-indigo-500 transition">Leaderboard</Link>
          <Link to="/discuss" className="hover:text-indigo-500 transition">Discussions</Link>
          <span>Built with React, Express, Supabase & Judge0</span>
        </div>
      </div>
    </footer>
  );
}
