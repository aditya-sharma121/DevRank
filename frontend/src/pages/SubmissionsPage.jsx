import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Code2, X } from 'lucide-react';
import { api } from '../services/api.js';
import { LoadingSpinner, VerdictBadge, DifficultyBadge } from '../components/Badges.jsx';

export function SubmissionsPage() {
  const [submissions, setSubmissions] = useState([]);
  const [statusFilter, setStatusFilter] = useState('All');
  const [langFilter, setLangFilter] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    setLoading(true);
    setError('');
    const qs = new URLSearchParams({ status: statusFilter, language: langFilter });
    api
      .get(`/submissions?${qs}`)
      .then((d) => setSubmissions(d.submissions || []))
      .catch((err) => {
        setSubmissions([]);
        setError(err.message || 'Failed to load submissions.');
      })
      .finally(() => setLoading(false));
  }, [statusFilter, langFilter]);

  const openCode = async (id) => {
    setError('');
    try {
      const res = await api.get(`/submissions/${id}`);
      setSelected(res.submission);
    } catch (err) {
      setError(err.message || 'Failed to open submission.');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">Submission History</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">Inspect all your past runs and verdicts.</p>
        </div>
        <div className="flex gap-2">
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="input-field py-2">
            <option value="All">All Verdicts</option>
            <option value="Accepted">Accepted</option>
            <option value="Wrong Answer">Wrong Answer</option>
            <option value="Compilation Error">Compilation Error</option>
            <option value="Runtime Error">Runtime Error</option>
            <option value="Time Limit Exceeded">Time Limit Exceeded</option>
          </select>
          <select value={langFilter} onChange={(e) => setLangFilter(e.target.value)} className="input-field py-2">
            <option value="All">All Languages</option>
            <option value="python">Python</option>
            <option value="cpp">C++</option>
            <option value="java">Java</option>
            <option value="c">C</option>
          </select>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-500 text-sm">{error}</div>
      )}

      {loading ? (
        <LoadingSpinner label="Loading submissions..." />
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 dark:bg-slate-900 text-xs uppercase text-slate-500 border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="py-3 px-4 text-left">Problem</th>
                  <th className="py-3 px-4 text-left">Verdict</th>
                  <th className="py-3 px-4 text-left">Language</th>
                  <th className="py-3 px-4 text-right">Tests</th>
                  <th className="py-3 px-4 text-right">Runtime</th>
                  <th className="py-3 px-4 text-right">Date</th>
                  <th className="py-3 px-4 text-center">Code</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {submissions.length === 0 ? (
                  <tr><td colSpan={7} className="py-12 text-center text-slate-500">No submissions found.</td></tr>
                ) : (
                  submissions.map((s) => (
                    <tr key={s.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                      <td className="py-3 px-4">
                        <Link to={`/problems/${s.problems?.slug}`} className="font-semibold hover:text-indigo-500">
                          {s.problems?.title || 'Unknown'}
                        </Link>
                      </td>
                      <td className="py-3 px-4"><VerdictBadge status={s.status} /></td>
                      <td className="py-3 px-4 font-mono text-xs uppercase">{s.language}</td>
                      <td className="py-3 px-4 text-right font-mono text-xs">{s.passed_count}/{s.total_count}</td>
                      <td className="py-3 px-4 text-right font-mono text-xs">{s.runtime_ms ?? '—'} ms</td>
                      <td className="py-3 px-4 text-right text-xs text-slate-500">{new Date(s.created_at).toLocaleString()}</td>
                      <td className="py-3 px-4 text-center">
                        <button onClick={() => openCode(s.id)} className="text-indigo-500 hover:underline inline-flex items-center gap-1 text-xs font-semibold">
                          <Code2 className="w-4 h-4" /> View
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {selected && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="card max-w-3xl w-full max-h-[85vh] flex flex-col overflow-hidden">
            <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="font-bold">{selected.problems?.title}</span>
                <DifficultyBadge difficulty={selected.problems?.difficulty || 'Easy'} />
                <VerdictBadge status={selected.status} />
              </div>
              <button onClick={() => setSelected(null)} className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-4 overflow-y-auto space-y-3">
              <pre className="p-4 rounded-xl bg-slate-950 text-slate-100 font-mono text-xs overflow-x-auto">
                {selected.source_code}
              </pre>
              {selected.compile_output && (
                <pre className="p-3 rounded-xl bg-orange-500/10 text-orange-400 font-mono text-xs whitespace-pre-wrap">{selected.compile_output}</pre>
              )}
              {selected.stderr && (
                <pre className="p-3 rounded-xl bg-rose-500/10 text-rose-400 font-mono text-xs whitespace-pre-wrap">{selected.stderr}</pre>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
