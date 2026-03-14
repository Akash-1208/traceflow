function SpanDetailPanel({ span, onClose }) {
  const isOpen = span !== null

  return (
    <>
      {/* Backdrop — clicking outside closes the panel */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40"
          style={{ backgroundColor: 'rgba(0,0,0,0.4)' }}
          onClick={onClose}
        />
      )}

      {/* Panel */}
      <div
        className="fixed top-0 right-0 h-full z-50 overflow-y-auto"
        style={{
          width: '420px',
          backgroundColor: 'var(--bg-card)',
          borderLeft: '1px solid var(--border)',
          transform: isOpen ? 'translateX(0)' : 'translateX(100%)',
          transition: 'transform 0.25s ease-in-out',
        }}
      >
        {span && (
          <div className="p-6">

            {/* Panel header */}
            <div className="flex items-center justify-between mb-6">
              <span className="text-sm font-semibold uppercase tracking-widest"
                style={{ color: 'var(--text-secondary)' }}>
                Span Detail
              </span>
              <button
                onClick={onClose}
                className="text-lg leading-none px-2 py-1 rounded"
                style={{ color: 'var(--text-secondary)' }}
                onMouseEnter={e => e.currentTarget.style.color = 'var(--text-primary)'}
                onMouseLeave={e => e.currentTarget.style.color = 'var(--text-secondary)'}
              >
                ✕
              </button>
            </div>

            {/* Service name */}
            <div className="mb-6">
              <div className="text-xs uppercase tracking-widest mb-1"
                style={{ color: 'var(--text-secondary)' }}>
                Service
              </div>
              <div className="text-xl font-semibold"
                style={{ color: 'var(--text-primary)' }}>
                {span.serviceName}
              </div>
            </div>

            {/* Operation */}
            <div className="mb-6">
              <div className="text-xs uppercase tracking-widest mb-1"
                style={{ color: 'var(--text-secondary)' }}>
                Operation
              </div>
              <div className="text-sm font-mono px-3 py-2 rounded-lg"
                style={{ backgroundColor: 'var(--bg-secondary)',
                  color: 'var(--accent-cyan)' }}>
                {span.operationName}
              </div>
            </div>

            {/* Status + Duration row */}
            <div className="grid grid-cols-2 gap-4 mb-6">
              <div>
                <div className="text-xs uppercase tracking-widest mb-2"
                  style={{ color: 'var(--text-secondary)' }}>
                  Status
                </div>
                <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 
                  rounded-full text-xs font-medium border`}
                  style={{
                    backgroundColor: span.status === 'ERROR'
                      ? 'var(--error-dim)' : 'var(--success-dim)',
                    borderColor: span.status === 'ERROR'
                      ? 'var(--error)' : 'var(--success)',
                    color: span.status === 'ERROR'
                      ? 'var(--error)' : 'var(--success)'
                  }}>
                  <span className={`w-1.5 h-1.5 rounded-full`}
                    style={{
                      backgroundColor: span.status === 'ERROR'
                        ? 'var(--error)' : 'var(--success)'
                    }} />
                  {span.status}
                </span>
              </div>
              <div>
                <div className="text-xs uppercase tracking-widest mb-2"
                  style={{ color: 'var(--text-secondary)' }}>
                  Duration
                </div>
                <div className="text-2xl font-mono font-semibold"
                  style={{ color: 'var(--text-primary)' }}>
                  {span.durationMs}
                  <span className="text-sm ml-1"
                    style={{ color: 'var(--text-secondary)' }}>ms</span>
                </div>
              </div>
            </div>

            {/* Span ID */}
            <div className="mb-6">
              <div className="text-xs uppercase tracking-widest mb-1"
                style={{ color: 'var(--text-secondary)' }}>
                Span ID
              </div>
              <div className="text-xs font-mono px-3 py-2 rounded-lg break-all"
                style={{ backgroundColor: 'var(--bg-secondary)',
                  color: 'var(--text-secondary)' }}>
                {span.spanId}
              </div>
            </div>

            {/* Error message — only shown if ERROR */}
            {span.status === 'ERROR' && span.errorMessage && (
              <div className="mb-6">
                <div className="text-xs uppercase tracking-widest mb-2"
                  style={{ color: 'var(--error)' }}>
                  Error
                </div>
                <div className="text-sm px-4 py-3 rounded-lg leading-relaxed"
                  style={{ backgroundColor: 'var(--error-dim)',
                    color: 'var(--error)',
                    border: '1px solid rgba(239,68,68,0.2)' }}>
                  {span.errorMessage}
                </div>
              </div>
            )}

          </div>
        )}
      </div>
    </>
  )
}

export default SpanDetailPanel