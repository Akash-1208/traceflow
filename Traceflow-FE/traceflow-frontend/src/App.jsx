import { useState } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import Dashboard from './pages/Dashboard'
import TraceDetail from './pages/TraceDetail'
import Login from './pages/Login'

function ProtectedRoute({ isLoggedIn, children }) {
  if (!isLoggedIn) {
    return <Navigate to="/login" />
  }
  return children
}

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false)

  return (
    <Routes>
      <Route path="/login" element={<Login onLogin={() => setIsLoggedIn(true)} />} />
      <Route path="/" element={<Navigate to="/dashboard" />} />
      <Route path="/dashboard" element={
        <ProtectedRoute isLoggedIn={isLoggedIn}>
          <Dashboard onLogout={() => setIsLoggedIn(false)} />
        </ProtectedRoute>
      } />
      <Route path="/traces/:traceId" element={
        <ProtectedRoute isLoggedIn={isLoggedIn}>
          <TraceDetail onLogout={() => setIsLoggedIn(false)} />
        </ProtectedRoute>
      } />
    </Routes>
  )
}

export default App