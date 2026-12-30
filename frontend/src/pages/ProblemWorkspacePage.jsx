import { useEffect, useState } from 'react';
import { useParams, useSearchParams, Link } from 'react-router-dom';
import Editor from '@monaco-editor/react';
import {
  Play, Send, RotateCcw, Star, ArrowLeft, Loader2, CheckCircle2, XCircle,
  AlertTriangle, Clock, MessageSquare, Terminal,
} from 'lucide-react';
import { api } from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useTheme } from '../context/ThemeContext.jsx';
import { DifficultyBadge, VerdictBadge, LoadingSpinner } from '../components/Badges.jsx';

const LANG_OPTIONS = [
  { key: 'python', label: 'Python 3', monaco: 'python' },
  { key: 'cpp', label: 'C++', monaco: 'cpp' },
  { key: 'java', label: 'Java', monaco: 'java' },
  { key: 'c', label: 'C', monaco: 'c' },
];

export function ProblemWorkspacePage() {
  const { slug } = useParams();
  const [searchParams] = useSearchParams();
  const contestId = searchParams.get('contestId');
  const { user, profile } = useAuth();
  const { theme } = useTheme();

  const [problem, setProblem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [language, setLanguage] = useState(profile?.preferred_language || 'python');
  const [editorTheme, setEditorTheme] = useState(theme === 'dark' ? 'vs-dark' : 'light');
  const [code, setCode] = useState('');
  const [customInput, setCustomInput] = useState('');
  const [leftTab, setLeftTab] = useState('description');
  const [bottomTab, setBottomTab] = useState('input');

  const [running, setRunning] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [execResult, setExecResult] = useState(null);
  const [execError, setExecError] = useState('');

  useEffect(() => {
    setEditorTheme(theme === 'dark' ? 'vs-dark' : 'light');
  }, [theme]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    setExecResult(null);
    setExecError('');

    api
      .get(`/problems/${slug}`)
      .then((data) => {
        if (!active) return;
        setProblem(data.problem);
        const starter = data.problem.starter_code?.[language] || '';
        setCode(starter);
        const firstInput = data.problem.visible_test_cases?.[0]?.input || data.problem.examples?.[0]?.input || '';
        setCustomInput(firstInput);
      })
      .catch((err) => active && setError(err.message))
      .finally(() => active && setLoading(false));

    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug]);

  const handleLanguageChange = (newLang) => {
    setLanguage(newLang);
    if (problem?.starter_code?.[newLang]) {
      setCode(problem.starter_code[newLang]);
    }
  };

  const handleReset = () => {
    if (problem?.starter_code?.[language]) {
      setCode(problem.starter_code[language]);
    }
  };

  const handleToggleFav = async () => {
    if (!user || !problem) return;
    try {
      const res = await api.post(`/problems/${problem.slug}/favourite`);
      setProblem((prev) => ({ ...prev, is_favourite: res.isFavourite }));
    } catch {
      // ignore
    }
  };

  const handleRun = async () => {
    if (!code.trim()) {
      setExecError('Source code cannot be empty.');
      setBottomTab('output');
      return;
    }
    setRunning(true);
    setExecError('');
    setExecResult(null);
    setBottomTab('output');
    try {
      const res = await api.post('/execute/run', {
        language,
        sourceCode: code,
        stdin: customInput,
        problemSlug: problem?.slug,
      });
      setExecResult({ mode: 'run', ...res });
    } catch (err) {
      setExecError(err.message || 'Code execution service unavailable.');
    } finally {
      setRunning(false);
    }
  };

  const handleSubmit = async () => {
    if (!user) {
      setExecError('Please sign in to submit solutions and track your progress.');
      setBottomTab('output');
      return;
    }
    if (!code.trim()) {
      setExecError('Source code cannot be empty.');
      setBottomTab('output');
      return;
    }
    setSubmitting(true);
    setExecError('');
    setExecResult(null);
    setBottomTab('output');
    try {
      const res = await api.post('/execute/submit', {
        problemSlug: problem.slug,
        language,
        sourceCode: code,
        contestId: contestId || null,
      });
      setExecResult({ mode: 'submit', ...res });
      if (res.verdict === 'Accepted') {
        setProblem((prev) => ({ ...prev, user_status: 'Solved' }));
      }
    } catch (err) {
      setExecError(err.message || 'Submission failed.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <LoadingSpinner label="Loading workspace..." />;
  if (error || !problem) {
    return (
      <div className="max-w-lg mx-auto py-20 px-4 text-center">
        <AlertTriangle className="w-10 h-10 text-amber-500 mx-auto mb-3" />
        <p className="font-bold text-lg mb-2">{error || 'Problem not found.'}</p>
        <Link to="/problems" className="btn-primary mt-3">Back to Problems</Link>
      </div>
    );
  }

  return (
    <div className="flex flex-col lg:h-[calc(100vh-4rem)] animate-fade-in">
      {/* Workspace Top Bar */}
      <div className="border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-2.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <Link to="/problems" className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500">
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <h1 className="font-bold text-sm sm:text-base truncate">{problem.title}</h1>
          <DifficultyBadge difficulty={problem.difficulty} />
          {problem.user_status === 'Solved' && (
            <span className="hidden sm:inline-flex items-center gap-1 text-xs font-semibold text-emerald-500">
              <CheckCircle2 className="w-3.5 h-3.5" /> Solved
            </span>
          )}
          {user && (
            <button onClick={handleToggleFav} className="text-slate-400 hover:text-amber-400 transition" title="Toggle favourite">
              <Star className={`w-4 h-4 ${problem.is_favourite ? 'fill-amber-400 text-amber-400' : ''}`} />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={language}
            onChange={(e) => handleLanguageChange(e.target.value)}
            className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
          >
            {LANG_OPTIONS.map((l) => (
              <option key={l.key} value={l.key}>{l.label}</option>
            ))}
          </select>
          <select
            value={editorTheme}
            onChange={(e) => setEditorTheme(e.target.value)}
            className="px-2.5 py-1.5 rounded-lg text-xs bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hidden sm:block"
          >
            <option value="vs-dark">Dark Editor</option>
            <option value="light">Light Editor</option>
          </select>
          <button onClick={handleReset} className="btn-secondary py-1.5 px-3 text-xs" title="Reset starter code">
            <RotateCcw className="w-3.5 h-3.5" /> Reset
          </button>
          <button onClick={handleRun} disabled={running || submitting} className="btn-secondary py-1.5 px-3.5 text-xs">
            {running ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Play className="w-3.5 h-3.5 text-emerald-500" />}
            Run
          </button>
          <button onClick={handleSubmit} disabled={running || submitting} className="btn-primary py-1.5 px-4 text-xs">
            {submitting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
            Submit
          </button>
        </div>
      </div>

      {/* Main Split Pane */}
      <div className="flex-1 grid lg:grid-cols-12 min-h-0">
        {/* Left: Problem Statement */}
        <div className="lg:col-span-5 border-b lg:border-b-0 lg:border-r border-slate-200 dark:border-slate-800 flex flex-col min-h-0 bg-white dark:bg-slate-950">
          <div className="flex items-center gap-1 px-4 pt-3 border-b border-slate-200 dark:border-slate-800">
            <button
              onClick={() => setLeftTab('description')}
              className={`px-3 py-2 text-xs font-semibold border-b-2 transition ${
                leftTab === 'description'
                  ? 'border-indigo-500 text-indigo-500'
                  : 'border-transparent text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
              }`}
            >
              Description
            </button>
            <Link
              to={`/discuss?problem=${problem.slug}`}
              className="px-3 py-2 text-xs font-semibold border-b-2 border-transparent text-slate-500 hover:text-indigo-500 inline-flex items-center gap-1"
            >
              <MessageSquare className="w-3.5 h-3.5" /> Discuss
            </Link>
          </div>

          <div className="p-5 overflow-y-auto space-y-5 text-sm leading-relaxed">
            <div className="flex flex-wrap gap-2 text-xs">
              <span className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-300 font-medium">
                {problem.category}
              </span>
              <span className="px-2.5 py-1 rounded-lg bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 font-medium">
                {problem.points} pts
              </span>
              <span className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-900 text-slate-500 inline-flex items-center gap-1">
                <Clock className="w-3 h-3" /> {(problem.time_limit_ms || 2000) / 1000}s limit
              </span>
            </div>

            <p className="text-slate-700 dark:text-slate-200 whitespace-pre-line">{problem.description}</p>

            {problem.input_format && (
              <div>
                <h3 className="font-bold text-xs uppercase tracking-wider text-slate-500 mb-1.5">Input Format</h3>
                <p className="text-slate-600 dark:text-slate-300 whitespace-pre-line">{problem.input_format}</p>
              </div>
            )}

            {problem.output_format && (
              <div>
                <h3 className="font-bold text-xs uppercase tracking-wider text-slate-500 mb-1.5">Output Format</h3>
                <p className="text-slate-600 dark:text-slate-300 whitespace-pre-line">{problem.output_format}</p>
              </div>
            )}

            {problem.constraints && (
              <div>
                <h3 className="font-bold text-xs uppercase tracking-wider text-slate-500 mb-1.5">Constraints</h3>
                <pre className="p-3 rounded-xl bg-slate-100 dark:bg-slate-900 font-mono text-xs whitespace-pre-wrap">
                  {problem.constraints}
                </pre>
              </div>
            )}

            {problem.examples?.length > 0 && (
              <div className="space-y-3">
                <h3 className="font-bold text-xs uppercase tracking-wider text-slate-500">Examples</h3>
                {problem.examples.map((ex, i) => (
                  <div key={i} className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 p-3.5 space-y-2">
                    <div className="text-xs font-bold text-slate-500">Example {i + 1}</div>
                    <div>
                      <span className="text-xs font-semibold text-slate-400">Input:</span>
                      <pre className="font-mono text-xs mt-0.5 bg-white dark:bg-slate-950 p-2 rounded-lg overflow-x-auto">{ex.input}</pre>
                    </div>
                    <div>
                      <span className="text-xs font-semibold text-slate-400">Output:</span>
                      <pre className="font-mono text-xs mt-0.5 bg-white dark:bg-slate-950 p-2 rounded-lg overflow-x-auto">{ex.output}</pre>
                    </div>
                    {ex.explanation && (
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        <strong>Explanation:</strong> {ex.explanation}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right: Monaco Editor + Console */}
        <div className="lg:col-span-7 flex flex-col min-h-[540px] lg:min-h-0">
          <div className="flex-1 min-h-[320px]">
            <Editor
              height="100%"
              language={LANG_OPTIONS.find((l) => l.key === language)?.monaco || 'python'}
              theme={editorTheme}
              value={code}
              onChange={(val) => setCode(val ?? '')}
              options={{
                fontSize: 14,
                fontFamily: "'JetBrains Mono', monospace",
                minimap: { enabled: false },
                automaticLayout: true,
                scrollBeyondLastLine: false,
                tabSize: 4,
                lineNumbers: 'on',
                autoIndent: 'full',
                formatOnPaste: true,
              }}
            />
          </div>

          {/* Bottom Console */}
          <div className="h-56 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 flex flex-col">
            <div className="flex items-center gap-2 px-4 py-2 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900">
              <button
                onClick={() => setBottomTab('input')}
                className={`px-3 py-1 rounded-lg text-xs font-semibold transition ${
                  bottomTab === 'input' ? 'bg-indigo-500/15 text-indigo-500' : 'text-slate-500'
                }`}
              >
                Custom Input
              </button>
              <button
                onClick={() => setBottomTab('output')}
                className={`px-3 py-1 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition ${
                  bottomTab === 'output' ? 'bg-indigo-500/15 text-indigo-500' : 'text-slate-500'
                }`}
              >
                <Terminal className="w-3.5 h-3.5" /> Execution Output
              </button>
            </div>

            <div className="flex-1 p-3.5 overflow-y-auto text-xs font-mono">
              {bottomTab === 'input' ? (
                <textarea
                  value={customInput}
                  onChange={(e) => setCustomInput(e.target.value)}
                  className="w-full h-full resize-none bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
                  placeholder="Enter custom stdin input here..."
                />
              ) : execError ? (
                <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-500 flex items-start gap-2 font-sans text-sm">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold">Execution Error</p>
                    <p className="text-xs mt-0.5 opacity-90">{execError}</p>
                  </div>
                </div>
              ) : !execResult ? (
                <p className="text-slate-400 font-sans">Click <strong>Run</strong> to execute with custom input, or <strong>Submit</strong> to evaluate against all test cases.</p>
              ) : (
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center gap-3 font-sans">
                    <VerdictBadge status={execResult.verdict} />
                    {execResult.mode === 'submit' && (
                      <span className="text-xs font-semibold text-slate-500">
                        Passed {execResult.passedCount} / {execResult.totalCount} test cases
                      </span>
                    )}
                    {execResult.runtimeMs !== null && execResult.runtimeMs !== undefined && (
                      <span className="text-xs text-slate-500">{execResult.runtimeMs} ms</span>
                    )}
                    {execResult.memoryKb !== null && execResult.memoryKb !== undefined && (
                      <span className="text-xs text-slate-500">{Math.round(execResult.memoryKb)} KB</span>
                    )}
                  </div>

                  {execResult.gamification?.newlySolved && (
                    <div className="p-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-500 font-sans text-xs">
                      🎉 Newly solved! +{execResult.gamification.pointsEarned} pts earned.
                      {execResult.gamification.newBadges?.length > 0 && (
                        <span> New badge unlocked: <strong>{execResult.gamification.newBadges.map((b) => b.name).join(', ')}</strong></span>
                      )}
                    </div>
                  )}

                  {execResult.compileOutput && (
                    <pre className="p-2.5 rounded-lg bg-orange-500/10 text-orange-400 whitespace-pre-wrap">{execResult.compileOutput}</pre>
                  )}
                  {execResult.stderr && (
                    <pre className="p-2.5 rounded-lg bg-rose-500/10 text-rose-400 whitespace-pre-wrap">{execResult.stderr}</pre>
                  )}
                  {execResult.stdout && (
                    <div>
                      <div className="text-slate-400 mb-1">stdout:</div>
                      <pre className="p-2.5 rounded-lg bg-slate-100 dark:bg-slate-900 whitespace-pre-wrap">{execResult.stdout}</pre>
                    </div>
                  )}

                  {execResult.visibleResults?.length > 0 && (
                    <div className="space-y-1.5 pt-1">
                      {execResult.visibleResults.map((tr) => (
                        <div key={tr.index} className="flex items-center gap-2 text-xs">
                          {tr.passed ? (
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                          ) : (
                            <XCircle className="w-3.5 h-3.5 text-rose-500" />
                          )}
                          <span>Visible Test #{tr.index}: {tr.verdict}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
