// src/App.jsx
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { ThemeProvider }  from './context/ThemeContext'
import { LangProvider }   from './context/LangContext'
import { AuthProvider }   from './context/AuthContext'
import { DeviceProvider } from './context/DeviceContext'

import Navbar             from './components/shared/Navbar'
import Footer             from './components/shared/Footer'
import ProtectedRoute     from './components/shared/ProtectedRoute'

// Student pages
import HomePage           from './pages/student/HomePage'
import SubmitPage         from './pages/student/SubmitPage'
import { SuccessPage, StatusPage } from './pages/student/StudentPages'
import { PollsPage, GuidelinesPage } from './pages/student/PollsAndGuidelines'

// Admin pages
import AdminLoginPage     from './pages/admin/AdminLoginPage'
import AdminLayout        from './pages/admin/AdminLayout'
import {
  DashboardPage, ComplaintsListPage, ComplaintDetailPage,
  AnalyticsPage, ModerationPage, UsersPage, AuditLogPage
} from './pages/admin/AdminPages'

function StudentLayout() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1">
        <Routes>
          <Route index          element={<HomePage />} />
          <Route path="submit"  element={<SubmitPage />} />
          <Route path="success" element={<SuccessPage />} />
          <Route path="status"  element={<StatusPage />} />
          <Route path="polls"   element={<PollsPage />} />
          <Route path="guidelines" element={<GuidelinesPage />} />
          <Route path="*"       element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <Footer />
    </div>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <DeviceProvider>
        <ThemeProvider>
          <LangProvider>
            <AuthProvider>
              <Toaster
                position="top-center"
                toastOptions={{
                  duration: 4000,
                  style: {
                    borderRadius: '12px',
                    fontFamily: 'DM Sans, sans-serif',
                    fontSize: '14px',
                    fontWeight: '500',
                  },
                  success: { style: { background: '#dcfce7', color: '#166534', border: '1px solid #bbf7d0' } },
                  error:   { style: { background: '#fee2e2', color: '#991b1b', border: '1px solid #fecaca' } },
                }}
              />
              <Routes>
                {/* Admin routes */}
                <Route path="/admin/login" element={<AdminLoginPage />} />
                <Route path="/admin" element={
                  <ProtectedRoute>
                    <AdminLayout />
                  </ProtectedRoute>
                }>
                  <Route index                   element={<Navigate to="/admin/dashboard" replace />} />
                  <Route path="dashboard"        element={<DashboardPage />} />
                  <Route path="complaints"       element={<ComplaintsListPage />} />
                  <Route path="complaints/:code" element={<ComplaintDetailPage />} />
                  <Route path="analytics"        element={<AnalyticsPage />} />
                  <Route path="moderation"       element={<ModerationPage />} />
                  <Route path="users"            element={<UsersPage />} />
                  <Route path="audit"            element={<AuditLogPage />} />
                </Route>

                {/* Student routes */}
                <Route path="/*" element={<StudentLayout />} />
              </Routes>
            </AuthProvider>
          </LangProvider>
        </ThemeProvider>
      </DeviceProvider>
    </BrowserRouter>
  )
}
