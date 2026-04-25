function flattenSpans(rootNode) {
  const rows = []

  function walk(node, depth) {
    if (!node) return

    rows.push({ ...node, depth })
    node.children?.forEach(child => walk(child, depth + 1))
  }

  walk(rootNode, 0)
  return rows.sort((a, b) => new Date(a.startTime) - new Date(b.startTime))
}

function formatOffset(ms) {
  if (ms < 1000) return `${Math.max(0, Math.round(ms))}ms`
  return `${(ms / 1000).toFixed(2)}s`
}

function buildTicks(durationMs) {
  if (durationMs <= 0) return [0]

  return Array.from({ length: 5 }, (_, index) => Math.round((durationMs / 4) * index))
}

function WaterfallChart({
  traceDetail,
  onSelectSpan,
  comparisonByService = {},
  compact = false
}) {
  const spans = flattenSpans(traceDetail.rootNode)

  if (spans.length === 0) {
    return (
      <div
        className="rounded-xl border px-6 py-12 text-center text-sm font-mono"
        style={{ borderColor: 'var(--border)', color: 'var(--text-secondary)' }}
      >
        no span timing data available
      </div>
    )
  }

  const startTimes = spans.map(span => new Date(span.startTime).getTime())
  const endTimes = spans.map(span => new Date(span.endTime).getTime())
  const traceStart = Math.min(...startTimes)
  const traceEnd = Math.max(...endTimes)
  const traceDuration = Math.max(traceEnd - traceStart, 1)
  const ticks = buildTicks(traceDuration)
  const gridTemplateColumns = compact
    ? 'minmax(160px, 220px) minmax(220px, 1fr) 72px'
    : 'minmax(220px, 280px) minmax(420px, 1fr) 90px'

  return (
    <div
      className="rounded-xl border overflow-hidden"
      style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg-secondary)' }}
    >
      <div
        className="grid items-center px-4 py-3 border-b text-xs font-mono"
        style={{
          gridTemplateColumns,
          borderColor: 'var(--border)',
          color: 'var(--text-secondary)'
        }}
      >
        <div>service / operation</div>
        <div className="relative h-6">
          {ticks.map(tick => (
            <div
              key={tick}
              className="absolute top-0 -translate-x-1/2"
              style={{ left: `${(tick / traceDuration) * 100}%` }}
            >
              {formatOffset(tick)}
            </div>
          ))}
        </div>
        <div className="text-right">duration</div>
      </div>

      <div className="divide-y" style={{ borderColor: 'var(--border)' }}>
        {spans.map(span => {
          const start = new Date(span.startTime).getTime()
          const end = new Date(span.endTime).getTime()
          const offsetPercent = ((start - traceStart) / traceDuration) * 100
          const widthPercent = Math.max(((end - start) / traceDuration) * 100, 1.2)
          const isError = span.status === 'ERROR'
          const comparison = comparisonByService[span.serviceName]
          const isMissingPeer = comparison === 'missing'
          const isSlower = comparison === 'slower'
          const barColor = isSlower
            ? 'var(--error)'
            : isMissingPeer
              ? 'var(--warning)'
              : isError
                ? 'var(--error)'
                : 'var(--accent-cyan)'

          return (
            <button
              key={span.spanId}
              type="button"
              onClick={() => onSelectSpan(span)}
              className="grid w-full items-center gap-0 px-4 py-3 text-left transition-colors"
              style={{
                gridTemplateColumns,
                backgroundColor: 'transparent',
                border: 0,
                cursor: 'pointer'
              }}
              onMouseEnter={e => e.currentTarget.style.backgroundColor = 'var(--bg-hover)'}
              onMouseLeave={e => e.currentTarget.style.backgroundColor = 'transparent'}
            >
              <div className="min-w-0 pr-4" style={{ paddingLeft: `${span.depth * 16}px` }}>
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className="h-2 w-2 shrink-0 rounded-full"
                    style={{ backgroundColor: barColor }}
                  />
                  <span className="truncate text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
                    {span.serviceName}
                  </span>
                </div>
                <div className="truncate text-xs font-mono mt-1" style={{ color: 'var(--accent-cyan)' }}>
                  {span.operationName}
                </div>
                {(isMissingPeer || isSlower) && (
                  <div
                    className="mt-1 text-xs font-mono"
                    style={{ color: isSlower ? 'var(--error)' : 'var(--warning)' }}
                  >
                    {isSlower ? 'slower than peer' : 'only in this trace'}
                  </div>
                )}
              </div>

              <div className="relative h-9">
                {ticks.map(tick => (
                  <div
                    key={tick}
                    className="absolute top-0 h-full border-l"
                    style={{
                      left: `${(tick / traceDuration) * 100}%`,
                      borderColor: 'rgba(100, 116, 139, 0.2)'
                    }}
                  />
                ))}
                <div
                  className="absolute top-1/2 h-5 -translate-y-1/2 rounded-md"
                  title={`${span.serviceName} ${span.operationName}`}
                  style={{
                    left: `${offsetPercent}%`,
                    width: `${widthPercent}%`,
                    minWidth: '8px',
                    backgroundColor: barColor,
                    boxShadow: isError || isSlower
                      ? '0 0 18px rgba(239, 68, 68, 0.22)'
                      : isMissingPeer
                        ? '0 0 18px rgba(245, 158, 11, 0.18)'
                        : '0 0 18px rgba(6, 182, 212, 0.16)'
                  }}
                />
              </div>

              <div className="text-right text-xs font-mono" style={{ color: 'var(--text-secondary)' }}>
                {formatOffset(span.durationMs ?? end - start)}
              </div>
            </button>
          )
        })}
      </div>
    </div>
  )
}

export default WaterfallChart
