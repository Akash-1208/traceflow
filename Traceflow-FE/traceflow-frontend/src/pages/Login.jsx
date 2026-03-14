import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

function Login({ onLogin }) {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  function handleSubmit() {
    setLoading(true)
    setError('')
    setTimeout(() => {
      if (username.trim() === 'guest' && password.trim() === 'guest') {
        onLogin()
        navigate('/dashboard')  // ← this is what was missing
      } else {
        setError('Invalid credentials — try guest / guest')
        setLoading(false)
      }
    }, 600)
  }
  function handleKeyDown(e) {
    if (e.key === 'Enter') handleSubmit()
  }

  return (
    <div style={{
      minHeight: '100vh',
      backgroundColor: 'var(--bg-primary)',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '16px',
      backgroundImage: 'radial-gradient(circle at 50% 40%, rgba(6,182,212,0.06) 0%, transparent 60%)'
    }}>

      {/* Logo */}
      <div style={{ marginBottom: '40px', textAlign: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px', marginBottom: '8px' }}>
          <div style={{
            width: '10px', height: '10px', borderRadius: '50%',
            backgroundColor: 'var(--accent-cyan)',
            animation: 'pulse 2s infinite'
          }} />
          <span style={{ fontSize: '28px', fontWeight: '700', color: 'var(--text-primary)', fontFamily: 'Inter, sans-serif' }}>
            Trace<span style={{ color: 'var(--accent-cyan)' }}>Flow</span>
          </span>
        </div>
        <p style={{ color: 'var(--text-secondary)', fontSize: '13px', margin: 0 }}>
          Distributed Request Visualization
        </p>
      </div>

      {/* Card */}
      <div style={{
        width: '100%',
        maxWidth: '420px',
        backgroundColor: 'var(--bg-card)',
        border: '1px solid var(--border)',
        borderRadius: '20px',
        padding: '36px',
        boxShadow: '0 0 60px rgba(6,182,212,0.06), 0 24px 60px rgba(0,0,0,0.5)'
      }}>

        <h1 style={{ color: 'var(--text-primary)', fontSize: '20px', fontWeight: '600', margin: '0 0 6px 0' }}>
          Welcome back
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '13px', margin: '0 0 28px 0' }}>
          Sign in to access your traces
        </p>

        {/* Username field */}
        <div style={{ marginBottom: '16px' }}>
          <label style={{
            display: 'block', color: 'var(--text-secondary)',
            fontSize: '11px', fontWeight: '600',
            textTransform: 'uppercase', letterSpacing: '0.08em',
            marginBottom: '8px'
          }}>
            Username
          </label>
          <input
            type="text"
            value={username}
            onChange={e => setUsername(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Enter username"
            style={{
              width: '100%',
              padding: '12px 16px',
              backgroundColor: 'var(--bg-secondary)',
              border: '1px solid var(--border)',
              borderRadius: '12px',
              color: 'var(--text-primary)',
              fontSize: '14px',
              fontFamily: 'JetBrains Mono, monospace',
              outline: 'none',
              boxSizing: 'border-box',
              transition: 'border-color 0.15s'
            }}
            onFocus={e => e.target.style.borderColor = 'var(--accent-cyan)'}
            onBlur={e => e.target.style.borderColor = 'var(--border)'}
          />
        </div>

        {/* Password field */}
        <div style={{ marginBottom: '24px' }}>
          <label style={{
            display: 'block', color: 'var(--text-secondary)',
            fontSize: '11px', fontWeight: '600',
            textTransform: 'uppercase', letterSpacing: '0.08em',
            marginBottom: '8px'
          }}>
            Password
          </label>
          <input
            type="password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Enter password"
            style={{
              width: '100%',
              padding: '12px 16px',
              backgroundColor: 'var(--bg-secondary)',
              border: '1px solid var(--border)',
              borderRadius: '12px',
              color: 'var(--text-primary)',
              fontSize: '14px',
              fontFamily: 'JetBrains Mono, monospace',
              outline: 'none',
              boxSizing: 'border-box',
              transition: 'border-color 0.15s'
            }}
            onFocus={e => e.target.style.borderColor = 'var(--accent-cyan)'}
            onBlur={e => e.target.style.borderColor = 'var(--border)'}
          />
        </div>

        {/* Error */}
        {error && (
          <div style={{
            marginBottom: '20px',
            padding: '12px 16px',
            backgroundColor: 'var(--error-dim)',
            border: '1px solid rgba(239,68,68,0.25)',
            borderRadius: '12px',
            color: 'var(--error)',
            fontSize: '12px',
            fontFamily: 'JetBrains Mono, monospace',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}>
            <span>⚠</span> {error}
          </div>
        )}

        {/* Button */}
        <button
          onClick={handleSubmit}
          disabled={loading}
          style={{
            width: '100%',
            padding: '13px',
            backgroundColor: loading ? 'var(--accent-cyan-dim)' : 'var(--accent-cyan)',
            border: 'none',
            borderRadius: '12px',
            color: '#0a0f1e',
            fontSize: '14px',
            fontWeight: '600',
            cursor: loading ? 'not-allowed' : 'pointer',
            boxShadow: loading ? 'none' : '0 0 24px rgba(6,182,212,0.35)',
            transition: 'all 0.15s',
            fontFamily: 'Inter, sans-serif'
          }}
          onMouseEnter={e => { if (!loading) e.target.style.boxShadow = '0 0 36px rgba(6,182,212,0.5)' }}
          onMouseLeave={e => { if (!loading) e.target.style.boxShadow = '0 0 24px rgba(6,182,212,0.35)' }}
        >
          {loading ? 'Signing in...' : 'Sign in →'}
        </button>

        {/* Divider + guest hint */}
        <div style={{
          marginTop: '24px',
          paddingTop: '24px',
          borderTop: '1px solid var(--border)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '10px'
        }}>
          <span style={{ color: 'var(--text-secondary)', fontSize: '12px' }}>
            Demo credentials:
          </span>
          <span style={{
            backgroundColor: 'var(--bg-secondary)',
            color: 'var(--accent-cyan)',
            fontSize: '12px',
            fontFamily: 'JetBrains Mono, monospace',
            padding: '3px 10px',
            borderRadius: '6px'
          }}>
            guest / guest
          </span>
        </div>
      </div>

      {/* Footer */}
      <p style={{ color: 'var(--text-muted)', fontSize: '11px', marginTop: '32px' }}>
        TraceFlow v1.0 — Open Source
      </p>
    </div>
  )
}

export default Login