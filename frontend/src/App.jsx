import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext.jsx';
import { AuthProvider } from './context/AuthContext.jsx';
import { Navbar } from './components/Navbar.jsx';
import { Footer } from './components/Footer.jsx';
import { ProtectedRoute } from './components/Badges.jsx';
import { LandingPage } from './pages/LandingPage.jsx';
import { LoginPage, RegisterPage, ForgotPasswordPage } from './pages/AuthPages.jsx';
import { ProblemsPage } from './pages/ProblemsPage.jsx';
import { ProblemWorkspacePage } from './pages/ProblemWorkspacePage.jsx';
import { DashboardPage } from './pages/DashboardPage.jsx';
import { SubmissionsPage } from './pages/SubmissionsPage.jsx';
import { ProfilePage } from './pages/ProfilePage.jsx';
import { LeaderboardPage } from './pages/LeaderboardPage.jsx';
import { ContestsPage, ContestDetailsPage } from './pages/ContestsPage.jsx';
import { DiscussPage } from './pages/DiscussPage.jsx';
import { SettingsPage } from './pages/SettingsPage.jsx';
import { AdminPage } from './pages/AdminPage.jsx';

function Layout() {
  const location = useLocation();
  const isWorkspace = location.pathname.startsWith('/problems/') && location.pathname.length > '/problems/'.length;

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1">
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
