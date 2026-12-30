import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight, Code2, Trophy, Zap, ShieldCheck, Flame, Terminal, MessageSquare, BarChart3,
} from 'lucide-react';
import { api } from '../services/api.js';
import { DifficultyBadge } from '../components/Badges.jsx';

const features = [
  {
    icon: Terminal,
    title: 'Monaco Code Workspace',
    desc: 'Write Python, C++, Java, and C with syntax highlighting, auto-indent, custom stdin, and instant Judge0 execution.',
  },
  {
    icon: ShieldCheck,
    title: 'Isolated Real Judging',
    desc: 'Every submission runs in an isolated sandbox with hidden test cases, strict timeouts, and honest verdicts.',
  },
  {
    icon: Trophy,
    title: 'Live Contests & Ratings',
    desc: 'Compete on scheduled contests with real countdowns, penalty scoring, and dynamic leaderboards.',
  },
  {
    icon: BarChart3,
    title: 'Progress Analytics',
    desc: 'Track solved counts by difficulty, acceptance rate, category mastery, streaks, XP, and earned badges.',
  },
  {
    icon: Flame,
    title: 'Daily Coding Streaks',
    desc: 'Build consistency with daily featured challenges, bonus points, and achievement milestones.',
  },
  {
    icon: MessageSquare,
    title: 'Problem Discussions',
    desc: 'Share approaches, ask questions, post replies, and upvote helpful solutions with fellow developers.',
  },
];

export function LandingPage() {
  const [daily, setDaily] = useState(null);

  useEffect(() => {
    api.get('/problems/daily').then(setDaily).catch(() => {});
  }, []);

  return (
    <div className="animate-fade-in">
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-slate-200 dark:border-slate-800/80">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-600/10 via-purple-600/5 to-transparent pointer-events-none" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-20 lg:py-28 relative">
          <div className="grid lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-7 space-y-6">
              <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full text-xs font-semibold bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20">
                <Zap className="w-3.5 h-3.5" /> Practice. Compete. Improve.
              </span>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.1]">
                Sharpen your algorithms on{' '}
                <span className="bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-500 bg-clip-text text-transparent">
                  DevRank
                </span>
              </h1>
              <p className="text-lg text-slate-600 dark:text-slate-300 max-w-2xl leading-relaxed">
                A modern competitive programming arena with 30+ original DSA challenges, isolated multi-language code execution, timed contests, global leaderboards, and real progress analytics.
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <Link to="/problems" className="btn-primary px-6 py-3 text-base">
                  Start Solving <ArrowRight className="w-4 h-4" />
                </Link>
                <Link to="/register" className="btn-secondary px-6 py-3 text-base">
                  Create Free Account
                </Link>
              </div>
              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-3 text-sm text-slate-500 dark:text-slate-400">
                <span className="inline-flex items-center gap-1.5"><Code2 className="w-4 h-4 text-blue-500" /> Python 3</span>
                <span className="inline-flex items-center gap-1.5"><Code2 className="w-4 h-4 text-indigo-500" /> C++</span>
                <span className="inline-flex items-center gap-1.5"><Code2 className="w-4 h-4 text-purple-500" /> Java</span>
                <span className="inline-flex items-center gap-1.5"><Code2 className="w-4 h-4 text-cyan-500" /> C</span>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="card p-6 border-indigo-500/20 bg-slate-900 text-slate-100 shadow-2xl shadow-indigo-950/30">
                <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-800">
                  <div className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full bg-rose-500" />
                    <span className="w-3 h-3 rounded-full bg-amber-500" />
                    <span className="w-3 h-3 rounded-full bg-emerald-500" />
                  </div>
                  <span className="text-xs font-mono text-slate-400">solution.py</span>
                </div>
                <pre className="text-xs sm:text-sm font-mono leading-relaxed text-indigo-200 overflow-x-auto">
{`def two_sum(nums, target):
    seen = {}
    for i, val in enumerate(nums):
        need = target - val
        if need in seen:
            return [seen[need], i]
        seen[val] = i
    return [-1]`}
                </pre>
                <div className="mt-5 pt-4 border-t border-slate-800 flex items-center justify-between text-xs">
                  <span className="text-slate-400">Isolated Judge0 Sandbox</span>
                  <span className="inline-flex items-center gap-1.5 text-emerald-400 font-semibold">
                    <ShieldCheck className="w-4 h-4" /> Real Test Case Judging
                  </span>
                </div>
              </div>

              {daily?.problem && (
                <Link
                  to={`/problems/${daily.problem.slug}`}
                  className="mt-4 card p-4 flex items-center justify-between gap-4 hover:border-indigo-500/50 transition group"
                >
                  <div>
                    <div className="flex items-center gap-2 text-xs font-semibold text-amber-500 mb-1">
                      <Flame className="w-3.5 h-3.5" /> Daily Challenge • +{daily.bonusPoints} Bonus XP
                    </div>
                    <p className="font-bold text-sm group-hover:text-indigo-500 transition">
                      {daily.problem.title}
                    </p>
                  </div>
                  <DifficultyBadge difficulty={daily.problem.difficulty} />
                </Link>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-20">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h2 className="text-3xl font-extrabold tracking-tight">Everything you need to level up</h2>
          <p className="text-slate-600 dark:text-slate-400 mt-3">
            Built from scratch with production security, honest judging, and zero fake statistics.
          </p>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map(({ icon: Icon, title, desc }) => (
            <div key={title} className="card p-6 hover:border-indigo-500/40 transition group">
              <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-blue-500/15 to-purple-500/15 flex items-center justify-center mb-4 text-indigo-500 group-hover:scale-105 transition">
                <Icon className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-lg mb-2">{title}</h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-8">
        <div className="rounded-3xl bg-gradient-to-r from-blue-600 to-purple-600 p-8 sm:p-12 text-white flex flex-col md:flex-row items-center justify-between gap-6">
          <div>
            <h2 className="text-2xl sm:text-3xl font-extrabold">Ready to climb the DevRank ladder?</h2>
            <p className="text-blue-100 mt-2 max-w-xl">
              Explore our curated original problem set, execute real code, and track every milestone.
            </p>
          </div>
          <Link to="/problems" className="px-6 py-3 rounded-xl bg-white text-indigo-700 font-bold text-sm hover:bg-blue-50 transition shrink-0">
            Browse 30 Problems →
          </Link>
        </div>
      </section>
    </div>
  );
}
