import StatusBadge from './StatusBadge'


function formatTime(timestamp) {
  if (!timestamp) return '—'
  const date = new Date(timestamp)
  return date.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false
  })
}

function TraceTable({ traces, onSelectTrace }) {
  return (
    <div className="rounded-xl border overflow-hidden" style={{ borderColor: 'var(--border)' }}>

      {/* Header */}
      <div className="grid grid-cols-5 px-6 py-3 text-xs font-semibold uppercase tracking-widest"
        style={{ backgroundColor: 'var(--bg-secondary)', color: 'var(--text-secondary)' }}>
        <span>Time</span>
        <span>Trace ID</span>
        <span>Service</span>
        <span>Status</span>
        <span>Duration</span>
      </div>

      {/* Rows */}
      {traces.map((trace) => (
        <div
          key={trace.traceId}
          onClick={() => onSelectTrace(trace.traceId)}
          className="grid grid-cols-5 px-6 py-4 cursor-pointer transition-colors duration-150 border-t items-center"
          style={{
            borderColor: 'var(--border)',
            backgroundColor: 'var(--bg-card)',
          }}
          onMouseEnter={e => e.currentTarget.style.backgroundColor = 'var(--bg-hover)'}
          onMouseLeave={e => e.currentTarget.style.backgroundColor = 'var(--bg-card)'}
        >
          <span className="text-xs font-mono" style={{ color: 'var(--text-secondary)' }}>
            {formatTime(trace.timestamp)}
          </span>

          <span className="text-sm font-mono truncate pr-4" style={{ color: 'var(--accent-cyan)' }}>
            {trace.traceId}
          </span>

          <span className="text-sm" style={{ color: 'var(--text-primary)' }}>
            {trace.rootServiceName}
          </span>

          <StatusBadge status={trace.status} />

          <span className="text-sm font-mono" style={{ color: 'var(--text-secondary)' }}>
            {trace.durationMs}ms
          </span>
        </div>
      ))}
    </div>
  )
}

export default TraceTable