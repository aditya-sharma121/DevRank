import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext.jsx';
import { AuthProvider } from './context/AuthContext.jsx';
import { Navbar } from './components/Navbar.jsx';
import { Footer } from './components/Footer.jsx';
import { ProtectedRoute, LoadingSpinner } from './components/Badges.jsx';
import { LandingPage } from './pages/LandingPage.jsx';

// Route-level code splitting for faster initial loads and smaller chunks
const LoginPage = lazy(() => import('./pages/AuthPages.jsx').then((m) => ({ default: m.LoginPage })));
const RegisterPage = lazy(() => import('./pages/AuthPages.jsx').then((m) => ({ default: m.RegisterPage })));
const ForgotPasswordPage = lazy(() => import('./pages/AuthPages.jsx').then((m) => ({ default: m.ForgotPasswordPage })));
const ProblemsPage = lazy(() => import('./pages/ProblemsPage.jsx').then((m) => ({ default: m.ProblemsPage })));
const ProblemWorkspacePage = lazy(() => import('./pages/ProblemWorkspacePage.jsx').then((m) => ({ default: m.ProblemWorkspacePage })));
const DashboardPage = lazy(() => import('./pages/DashboardPage.jsx').then((m) => ({ default: m.DashboardPage })));
const SubmissionsPage = lazy(() => import('./pages/SubmissionsPage.jsx').then((m) => ({ default: m.SubmissionsPage })));
const ProfilePage = lazy(() => import('./pages/ProfilePage.jsx').then((m) => ({ default: m.ProfilePage })));
const LeaderboardPage = lazy(() => import('./pages/LeaderboardPage.jsx').then((m) => ({ default: m.LeaderboardPage })));
const ContestsPage = lazy(() => import('./pages/ContestsPage.jsx').then((m) => ({ default: m.ContestsPage })));
const ContestDetailsPage = lazy(() => import('./pages/ContestsPage.jsx').then((m) => ({ default: m.ContestDetailsPage })));
const DiscussPage = lazy(() => import('./pages/DiscussPage.jsx').then((m) => ({ default: m.DiscussPage })));
const SettingsPage = lazy(() => import('./pages/SettingsPage.jsx').then((m) => ({ default: m.SettingsPage })));
const AdminPage = lazy(() => import('./pages/AdminPage.jsx').then((m) => ({ default: m.AdminPage })));

function Layout() {
  const location = useLocation();
  const isWorkspace = location.pathname.startsWith('/problems/') && location.pathname.length > '/problems/'.length;

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1">
        <Suspense fallback={<LoadingSpinner label="Loading page..." />}>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/problems" element={<ProblemsPage />} />
            <Route path="/problems/:slug" element={<ProblemWorkspacePage />} />
            <Route path="/leaderboard" element={<LeaderboardPage />} />
            <Route path="/contests" element={<ContestsPage />} />
            <Route path="/contests/:slug" element={<ContestDetailsPage />} />
            <Route path="/discuss" element={<DiscussPage />} />
            <Route path="/profile/:username" element={<ProfilePage />} />

            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <DashboardPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/submissions"
              element={
                <ProtectedRoute>
                  <SubmissionsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/settings"
              element={
                <ProtectedRoute>
                  <SettingsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin"
              element={
                <ProtectedRoute adminOnly>
                  <AdminPage />
                </ProtectedRoute>
              }
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </main>
      {!isWorkspace && <Footer />}
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <Layout />
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}
