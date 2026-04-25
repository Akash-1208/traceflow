import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import TraceTable from '../components/TraceTable'
import { useTraces, useServiceNames } from '../hooks/useTraces'

// Debounce hook — prevents firing API on every keystroke in search
function useDebounce(value, delay = 400) {
  const [debounced, setDebounced] = useState(value)

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay)
    return () => clearTimeout(timer)
  }, [value, delay])

  return debounced
}

function Dashboard({ onLogout }) {
  const navigate = useNavigate()

  // Filter state — all filters live here
  const [search, setSearch] = useState('')
  const [serviceName, setServiceName] = useState('')
  const [status, setStatus] = useState('ALL')
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [selectedTraceIds, setSelectedTraceIds] = useState([])

  // Debounce search so we don't hit backend on every keystroke
  const debouncedSearch = useDebounce(search, 400)

  // Build filters object — only include non-empty values
  const filters = {
    ...(debouncedSearch && { search: debouncedSearch }),
    ...(serviceName && { serviceName }),
    ...(status !== 'ALL' && { status }),
    ...(from && { from: new Date(from).toISOString() }),
    ...(to && { to: new Date(to).toISOString() }),
  }

  const { data: traces, isLoading, isError } = useTraces(filters)
  const { data: serviceNames = [] } = useServiceNames()

  function handleSelectTrace(traceId) {
    navigate(`/traces/${traceId}`)
  }

  function handleToggleCompare(traceId) {
    setSelectedTraceIds(current => {
      if (current.includes(traceId)) {
        return current.filter(id => id !== traceId)
      }

      if (current.length === 2) {
        return current
      }

      return [...current, traceId]
    })
  }

  function handleCompare() {
    if (selectedTraceIds.length !== 2) return
    navigate(`/compare/${selectedTraceIds[0]}/${selectedTraceIds[1]}`)
  }

  function handleReset() {
    setSearch('')
    setServiceName('')
    setStatus('ALL')
    setFrom('')
    setTo('')
    setSelectedTraceIds([])
  }

  const hasActiveFilters = search || serviceName || status !== 'ALL' || from || to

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
        <div className="mb-6">
          <h1 className="text-2xl font-semibold mb-1" style={{ color: 'var(--text-primary)' }}>
            Recent Requests
          </h1>
          <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
            Click any trace to visualize the request journey across services
          </p>
        </div>

        {/* Search Bar */}
        <div className="mb-4">
          <input
            type="text"
            placeholder="🔍  Search by trace ID or service name..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            style={{
              width: '100%',
              backgroundColor: 'var(--bg-secondary)',
              border: '1px solid var(--border)',
              borderRadius: '10px',
              padding: '10px 16px',
              fontSize: '14px',
              color: 'var(--text-primary)',
              outline: 'none',
              fontFamily: 'monospace',
              boxSizing: 'border-box'
            }}
            onFocus={e => e.target.style.borderColor = 'var(--accent-cyan)'}
            onBlur={e => e.target.style.borderColor = 'var(--border)'}
          />
        </div>

        {/* Filter Row */}
        <div className="flex flex-wrap gap-3 mb-6 items-center">

          {/* Service Dropdown */}
          <select
            value={serviceName}
            onChange={e => setServiceName(e.target.value)}
            style={{
              backgroundColor: 'var(--bg-secondary)',
              border: '1px solid var(--border)',
              borderRadius: '8px',
              padding: '8px 12px',
              fontSize: '13px',
              color: serviceName ? 'var(--text-primary)' : 'var(--text-secondary)',
              cursor: 'pointer',
              outline: 'none'
            }}
          >
            <option value="">All Services</option>
            {serviceNames.map(name => (
              <option key={name} value={name}>{name}</option>
            ))}
          </select>

          {/* Status Dropdown */}
          <select
            value={status}
            onChange={e => setStatus(e.target.value)}
            style={{
              backgroundColor: 'var(--bg-secondary)',
              border: '1px solid var(--border)',
              borderRadius: '8px',
              padding: '8px 12px',
              fontSize: '13px',
              color: status !== 'ALL' ? 'var(--text-primary)' : 'var(--text-secondary)',
              cursor: 'pointer',
              outline: 'none'
            }}
          >
            <option value="ALL">All Status</option>
            <option value="ERROR">❌ Error</option>
            <option value="OK">✅ OK</option>
          </select>

          {/* From Date */}
          <input
            type="datetime-local"
            value={from}
            onChange={e => setFrom(e.target.value)}
            style={{
              backgroundColor: 'var(--bg-secondary)',
              border: '1px solid var(--border)',
              borderRadius: '8px',
              padding: '8px 12px',
              fontSize: '13px',
              color: from ? 'var(--text-primary)' : 'var(--text-secondary)',
              outline: 'none',
              colorScheme: 'dark'
            }}
          />

          {/* To Date */}
          <input
            type="datetime-local"
            value={to}
            onChange={e => setTo(e.target.value)}
            style={{
              backgroundColor: 'var(--bg-secondary)',
              border: '1px solid var(--border)',
              borderRadius: '8px',
              padding: '8px 12px',
              fontSize: '13px',
              color: to ? 'var(--text-primary)' : 'var(--text-secondary)',
              outline: 'none',
              colorScheme: 'dark'
            }}
          />

          {/* Reset Button — only shown when filters are active */}
          {hasActiveFilters && (
            <button
              onClick={handleReset}
              style={{
                backgroundColor: 'transparent',
                border: '1px solid var(--border)',
                borderRadius: '8px',
                padding: '8px 14px',
                fontSize: '13px',
                color: 'var(--text-secondary)',
                cursor: 'pointer'
              }}
              onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--accent-cyan)'}
              onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border)'}
            >
              ✕ Reset
            </button>
          )}
        </div>

        {/* Loading state */}
        {isLoading && (
          <div className="text-sm font-mono text-center py-16"
            style={{ color: 'var(--text-secondary)' }}>
            collecting traces...
          </div>
        )}

        {selectedTraceIds.length > 0 && (
          <div
            className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border px-4 py-3"
            style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg-secondary)' }}
          >
            <div className="text-sm" style={{ color: 'var(--text-secondary)' }}>
              <span style={{ color: 'var(--text-primary)' }}>{selectedTraceIds.length}/2</span>
              {' '}traces selected for comparison
            </div>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setSelectedTraceIds([])}
                className="text-sm px-3 py-1.5 rounded-lg border transition-colors"
                style={{
                  borderColor: 'var(--border)',
                  color: 'var(--text-secondary)',
                  backgroundColor: 'transparent'
                }}
              >
                Clear
              </button>
              {selectedTraceIds.length === 2 && (
                <button
                  type="button"
                  onClick={handleCompare}
                  className="text-sm px-4 py-1.5 rounded-lg border transition-colors"
                  style={{
                    borderColor: 'var(--accent-cyan)',
                    color: 'var(--bg-primary)',
                    backgroundColor: 'var(--accent-cyan)'
                  }}
                >
                  Compare
                </button>
              )}
            </div>
          </div>
        )}

        {/* Trace list or empty state */}
        {!isLoading && !isError && traces && (
          traces.length === 0 ? (
            <div className="rounded-xl border py-20 flex flex-col items-center gap-4"
              style={{ borderColor: 'var(--border)', borderStyle: 'dashed' }}>
              <div className="text-4xl">⬡</div>
              <div className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
                {hasActiveFilters ? 'No traces match your filters' : 'No traces yet'}
              </div>
              <div className="text-sm text-center max-w-sm"
                style={{ color: 'var(--text-secondary)' }}>
                {hasActiveFilters
                  ? 'Try adjusting or resetting your filters.'
                  : 'Start your demo services with the OTel agent attached and fire a request.'}
              </div>
              {!hasActiveFilters && (
                <div className="text-xs font-mono px-4 py-2 rounded-lg mt-2"
                  style={{ backgroundColor: 'var(--bg-secondary)', color: 'var(--accent-cyan)' }}>
                  GET http://localhost:8081/service-a/process
                </div>
              )}
            </div>
          ) : (
            <TraceTable
              traces={traces}
              onSelectTrace={handleSelectTrace}
              selectedTraceIds={selectedTraceIds}
              onToggleCompare={handleToggleCompare}
              compareDisabledIds={
                selectedTraceIds.length === 2
                  ? traces
                    .map(trace => trace.traceId)
                    .filter(traceId => !selectedTraceIds.includes(traceId))
                  : []
              }
            />
          )
        )}
      </div>
    </div>
  )
}

export default Dashboard
