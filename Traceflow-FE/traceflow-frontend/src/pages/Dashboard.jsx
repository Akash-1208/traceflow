import { useNavigate } from 'react-router-dom'
import TraceTable from '../components/TraceTable'
import { useTraces } from '../hooks/useTraces'

function Dashboard({ onLogout }) {
  const navigate = useNavigate()
  const { data: traces, isLoading, isError } = useTraces()

  function handleSelectTrace(traceId) {
    navigate(`/traces/${traceId}`)
  }

  return (
    <div style={{ backgroundColor: 'var(--bg-primary)', minHeight: '100vh' }}>

      {/* Header */}
      <div className="border-b px-8 py-5 flex items-center justify-between"
        style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg-secondary)' }}>
        <div className="flex items-center gap-3">
          <div className="w-2 h-2 rounded-full animate-pulse"
            style={{ backgroundColor: 'var(--accent-cyan)' }} />
          <span className="text-xl font-bold tracking-tight" style={{ color: 'var(--text-primary)' }}>
            Trace<span style={{ color: 'var(--accent-cyan)' }}>Flow</span>
          </span>
        </div>
        <div className="text-sm font-mono px-3 py-1 rounded-full border"
          style={{ color: 'var(--text-secondary)', borderColor: 'var(--border)' }}>
          {isLoading ? '...' : `${traces?.length ?? 0} traces`}
        </div>
        <button
    onClick={onLogout}
    style={{
      backgroundColor: 'transparent',
      border: '1px solid var(--border)',
      color: 'var(--text-secondary)',
      padding: '4px 14px',
      borderRadius: '8px',
      fontSize: '13px',
      cursor: 'pointer',
      fontFamily: 'Inter, sans-serif'
    }}
    onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--error)'}
    onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border)'}
  >
    Logout
  </button>
      </div>

      {/* Main Content */}
      <div className="px-8 py-8 max-w-6xl mx-auto">
        <div className="mb-8">
          <h1 className="text-2xl font-semibold mb-1" style={{ color: 'var(--text-primary)' }}>
            Recent Requests
          </h1>
          <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
            Click any trace to visualize the request journey across services
          </p>
        </div>

        {/* Loading state */}
        {isLoading && (
          <div className="text-sm font-mono text-center py-16"
            style={{ color: 'var(--text-secondary)' }}>
            collecting traces...
          </div>
        )}

        {/* Error state */}
        {!isLoading && !isError && traces && (
  traces.length === 0 ? (
    <div className="rounded-xl border py-20 flex flex-col items-center gap-4"
      style={{ borderColor: 'var(--border)', borderStyle: 'dashed' }}>
      <div className="text-4xl">⬡</div>
      <div className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
        No traces yet
      </div>
      <div className="text-sm text-center max-w-sm"
        style={{ color: 'var(--text-secondary)' }}>
        Start your demo services with the OTel agent attached and fire a request.
        Traces will appear here automatically.
      </div>
      <div className="text-xs font-mono px-4 py-2 rounded-lg mt-2"
        style={{ backgroundColor: 'var(--bg-secondary)', color: 'var(--accent-cyan)' }}>
        GET http://localhost:8081/service-a/process
      </div>
    </div>
  ) : (
    <TraceTable
      traces={traces}
      onSelectTrace={handleSelectTrace}
    />
  )
)}
      </div>
    </div>
  )
}

export default Dashboard