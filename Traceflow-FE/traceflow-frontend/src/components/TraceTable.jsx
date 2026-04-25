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

function TraceTable({
  traces,
  onSelectTrace,
  selectedTraceIds = [],
  onToggleCompare,
  compareDisabledIds = []
}) {
  const canCompare = typeof onToggleCompare === 'function'

  return (
    <div className="rounded-xl border overflow-hidden" style={{ borderColor: 'var(--border)' }}>

      {/* Header */}
      <div
        className="grid px-6 py-3 text-xs font-semibold uppercase tracking-widest"
        style={{
          gridTemplateColumns: canCompare ? '52px 1fr 1.5fr 1fr 1fr 1fr' : '1fr 1.5fr 1fr 1fr 1fr',
          backgroundColor: 'var(--bg-secondary)',
          color: 'var(--text-secondary)'
        }}
      >
        {canCompare && <span>Pick</span>}
        <span>Time</span>
        <span>Trace ID</span>
        <span>Service</span>
        <span>Status</span>
        <span>Duration</span>
      </div>

      {/* Rows */}
      {traces.map((trace) => {
        const isSelected = selectedTraceIds.includes(trace.traceId)
        const isCompareDisabled = compareDisabledIds.includes(trace.traceId)

        return (
          <div
            key={trace.traceId}
            onClick={() => onSelectTrace(trace.traceId)}
            className="grid px-6 py-4 cursor-pointer transition-colors duration-150 border-t items-center"
            style={{
              gridTemplateColumns: canCompare ? '52px 1fr 1.5fr 1fr 1fr 1fr' : '1fr 1.5fr 1fr 1fr 1fr',
              borderColor: 'var(--border)',
              backgroundColor: isSelected ? 'rgba(6, 182, 212, 0.08)' : 'var(--bg-card)',
            }}
            onMouseEnter={e => e.currentTarget.style.backgroundColor = 'var(--bg-hover)'}
            onMouseLeave={e => e.currentTarget.style.backgroundColor = isSelected ? 'rgba(6, 182, 212, 0.08)' : 'var(--bg-card)'}
          >
            {canCompare && (
              <span onClick={e => e.stopPropagation()}>
                <input
                  type="checkbox"
                  checked={isSelected}
                  disabled={isCompareDisabled}
                  onChange={() => onToggleCompare(trace.traceId)}
                  aria-label={`Select ${trace.traceId} for comparison`}
                  style={{
                    width: '16px',
                    height: '16px',
                    accentColor: 'var(--accent-cyan)',
                    cursor: isCompareDisabled ? 'not-allowed' : 'pointer'
                  }}
                />
              </span>
            )}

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
        )
      })}
    </div>
  )
}

export default TraceTable
