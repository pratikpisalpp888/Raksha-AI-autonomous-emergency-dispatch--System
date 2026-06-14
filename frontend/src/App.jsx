import { useState, useEffect } from 'react'
import { motion } from "framer-motion"
import { 
  BrowserRouter, 
  Routes, 
  Route, 
  Navigate,
} from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'

// ─── Route Guards ──────────────────────────────────────────
function ProtectedRoute({ children }) {
  const { agent, isAuthenticated, isLoading } = useAuth()
  console.log('[ProtectedRoute] state:', { isAuthenticated, isLoading })
  
  if (isLoading) return <div className="min-h-screen bg-[#030810]" />
  
  if (!isAuthenticated || !agent) {
    return <Navigate to="/login" replace />
  }
  return children
}

function PublicRoute({ children }) {
  const { isAuthenticated, isLoading } = useAuth()
  console.log('[PublicRoute] state:', { isAuthenticated, isLoading })
  
  if (isLoading) return <div className="min-h-screen bg-[#030810]" />
  
  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />
  }
  return children
}

// ─── Main Content Wrapper ──────────────────────────────────
import LandingPage from './pages/LandingPage'
import LoginPage from './pages/LoginPage'
import DashboardPage from './pages/DashboardPage'
import CaseDetailPage from './pages/CaseDetailPage'
import ReportsPage from './pages/ReportsPage'
import { GlobalWebSocket } from './components/shared/GlobalWebSocket'

function AppContent() {
  return (
    <BrowserRouter>
      <GlobalWebSocket />
      <Routes>
        <Route path="/" element={<LandingPage />} />

        <Route path="/login" element={
          <PublicRoute>
            <LoginPage />
          </PublicRoute>
        } />
        
        <Route path="/dashboard" element={
          <ProtectedRoute>
            <DashboardPage />
          </ProtectedRoute>
        } />

        <Route path="/case/:caseId" element={
          <ProtectedRoute>
            <CaseDetailPage />
          </ProtectedRoute>
        } />

        <Route path="/reports" element={
          <ProtectedRoute>
            <ReportsPage />
          </ProtectedRoute>
        } />

        {/* Default redirects */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  )
}
