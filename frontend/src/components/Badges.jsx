import { Loader2, ShieldAlert } from 'lucide-react';
import { Navigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export function DifficultyBadge({ difficulty }) {
  const styles = {
    Easy: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30',
    Medium: 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30',
    Hard: 'bg-rose-500/15 text-rose-600 dark:text-rose-400 border-rose-500/30',
  };
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${styles[difficulty] || styles.Easy}`}>
      {difficulty}
    </span>
  );
}

export function VerdictBadge({ status }) {
  const styles = {
    Accepted: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30',
    'Wrong Answer': 'bg-rose-500/15 text-rose-600 dark:text-rose-400 border-rose-500/30',
    'Compilation Error': 'bg-orange-500/15 text-orange-600 dark:text-orange-400 border-orange-500/30',
    'Runtime Error': 'bg-red-500/15 text-red-600 dark:text-red-400 border-red-500/30',
    'Time Limit Exceeded': 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30',
    'Memory Limit Exceeded': 'bg-purple-500/15 text-purple-600 dark:text-purple-400 border-purple-500/30',
    'Internal Error': 'bg-slate-500/15 text-slate-600 dark:text-slate-300 border-slate-500/30',
  };
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${styles[status] || styles['Internal Error']}`}>
      {status}
    </span>
  );
}

export function LoadingSpinner({ label = 'Loading...' }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 gap-3 text-slate-500 dark:text-slate-400">
      <Loader2 className="w-7 h-7 animate-spin text-indigo-500" />
      <span className="text-sm font-medium">{label}</span>
    </div>
  );
}

export function ConfigNotice({ title, message }) {
  return (
    <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 flex items-start gap-3 text-amber-800 dark:text-amber-300">
      <ShieldAlert className="w-5 h-5 shrink-0 mt-0.5" />
      <div className="text-sm">
        <p className="font-semibold">{title}</p>
        <p className="opacity-90 mt-0.5">{message}</p>
      </div>
    </div>
  );
}

export function ProtectedRoute({ children, adminOnly = false }) {
  const { user, isAdmin, loading } = useAuth();
  if (loading) return <LoadingSpinner label="Checking session..." />;
  if (!user) return <Navigate to="/login" replace />;
  if (adminOnly && !isAdmin) {
    return (
      <div className="max-w-lg mx-auto py-20 px-4 text-center">
        <ShieldAlert className="w-12 h-12 mx-auto text-rose-500 mb-3" />
        <h2 className="text-2xl font-bold mb-2">Access Restricted</h2>
        <p className="text-slate-500 dark:text-slate-400 mb-6">
          This area requires administrator privileges verified on the server.
        </p>
        <Link to="/dashboard" className="btn-primary">Back to Dashboard</Link>
      </div>
    );
  }
  return children;
}
