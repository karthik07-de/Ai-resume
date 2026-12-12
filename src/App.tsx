import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { AuthProvider, useAuth } from './hooks/useAuth'
import { ThemeProvider } from './hooks/useTheme'
import { DashboardLayout } from './components/layout/DashboardLayout'
import LandingPage from './pages/LandingPage'
import LoginPage from './pages/LoginPage'
import SignupPage from './pages/SignupPage'
import DashboardPage from './pages/DashboardPage'
import ResumeAnalyzerPage from './pages/ResumeAnalyzerPage'
import ResumeBuilderPage from './pages/ResumeBuilderPage'
import AnalysisResultsPage from './pages/AnalysisResultsPage'
import JobMatcherPage from './pages/JobMatcherPage'
import InterviewPrepPage from './pages/InterviewPrepPage'
import HistoryPage from './pages/HistoryPage'
import SettingsPage from './pages/SettingsPage'
import NotFoundPage from './pages/NotFoundPage'
import type { ReactNode } from 'react'

/**
 * The API validates the account session; this protects the frontend routes.
 */
function RequireAuth({ children }: { children: ReactNode }) {
  const { isAuthenticated, isLoading } = useAuth()
  const location = useLocation()
  if (isLoading) {
    return <div className="p-8 text-center text-sm text-ink-muted">Restoring your account…</div>
  }
  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />
  }
  return children
}

function AuthOnlyRoutes() {
  return (
    <RequireAuth>
      <DashboardLayout />
    </RequireAuth>
  )
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            {/* Public routes */}
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/signup" element={<SignupPage />} />

            {/* Protected app routes */}
            <Route element={<AuthOnlyRoutes />}>
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/analyzer" element={<ResumeAnalyzerPage />} />
              <Route path="/resume-builder" element={<ResumeBuilderPage />} />
              <Route path="/results/:id" element={<AnalysisResultsPage />} />
              <Route path="/job-matcher" element={<JobMatcherPage />} />
              <Route path="/interview-prep" element={<InterviewPrepPage />} />
              <Route path="/history" element={<HistoryPage />} />
              <Route path="/settings" element={<SettingsPage />} />
            </Route>

            {/* Redirects + 404 */}
            <Route path="/home" element={<Navigate to="/" replace />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  )
}

