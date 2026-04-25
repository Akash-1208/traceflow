import { useState } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import Dashboard from './pages/Dashboard'
import TraceDetail from './pages/TraceDetail'
import TraceCompare from './pages/TraceCompare'
import Login from './pages/Login'
import ChatPanel from './components/ChatPanel'

function ProtectedRoute({ isLoggedIn, children }) {
  if (!isLoggedIn) {
    return <Navigate to="/login" />
  }
  return children
}

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false)

  return (
    <>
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
        <Route path="/compare/:traceId1/:traceId2" element={
          <ProtectedRoute isLoggedIn={isLoggedIn}>
            <TraceCompare onLogout={() => setIsLoggedIn(false)} />
          </ProtectedRoute>
        } />
      </Routes>
      {isLoggedIn && <ChatPanel />}
    </>
  )
}

export default App
