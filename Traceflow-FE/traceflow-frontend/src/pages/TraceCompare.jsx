import { useMemo } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import WaterfallChart from '../components/WaterfallChart'
import SpanDetailPanel from '../components/SpanDetailPanel'
import StatusBadge from '../components/StatusBadge'
import { useTraceDetail } from '../hooks/useTraces'
import { useState } from 'react'

function flattenSpans(rootNode) {
  const spans = []

  function walk(node) {
    if (!node) return
    spans.push(node)
    node.children?.forEach(walk)
  }

  walk(rootNode)
  return spans
}

function getTraceMetrics(traceDetail) {
  const spans = flattenSpans(traceDetail?.rootNode)

  if (spans.length === 0) {
    return {
      durationMs: 0,
      totalSpans: 0,
      status: 'OK',
      spans
    }
  }

  const starts = spans.map(span => new Date(span.startTime).getTime())
  const ends = spans.map(span => new Date(span.endTime).getTime())

  return {
    durationMs: Math.max(...ends) - Math.min(...starts),
    totalSpans: traceDetail.totalSpans,
    status: spans.some(span => span.status === 'ERROR') ? 'ERROR' : 'OK',
    spans
  }
}

function buildServiceDurationMap(spans) {
  return spans.reduce((acc, span) => {
    acc[span.serviceName] = (acc[span.serviceName] ?? 0) + (span.durationMs ?? 0)
    return acc
  }, {})
}

function buildComparison(leftSpans, rightSpans) {
  const leftDurations = buildServiceDurationMap(leftSpans)
  const rightDurations = buildServiceDurationMap(rightSpans)
  const leftComparison = {}
  const rightComparison = {}
  const serviceNames = new Set([...Object.keys(leftDurations), ...Object.keys(rightDurations)])

  serviceNames.forEach(serviceName => {
    const leftDuration = leftDurations[serviceName]
    const rightDuration = rightDurations[serviceName]

    if (leftDuration == null) {
      rightComparison[serviceName] = 'missing'
      return
    }

    if (rightDuration == null) {
      leftComparison[serviceName] = 'missing'
      return
    }

    if (leftDuration > rightDuration * 2) {
      leftComparison[serviceName] = 'slower'
    } else if (rightDuration > leftDuration * 2) {
      rightComparison[serviceName] = 'slower'
    }
  })

  return { leftComparison, rightComparison }
}

function formatDuration(ms) {
  if (ms < 1000) return `${Math.max(0, Math.round(ms))}ms`
  return `${(ms / 1000).toFixed(2)}s`
}

function TraceSummaryCard({ title, traceId, metrics }) {
  return (
    <div
      className="rounded-xl border p-4"
      style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg-secondary)' }}
    >
      <div className="text-xs uppercase tracking-widest mb-2" style={{ color: 'var(--text-secondary)' }}>
        {title}
      </div>
      <div className="text-sm font-mono truncate mb-4" style={{ color: 'var(--accent-cyan)' }}>
        {traceId}
      </div>
      <div className="grid grid-cols-3 gap-3 items-center">
        <div>
          <div className="text-xs mb-1" style={{ color: 'var(--text-secondary)' }}>Duration</div>
          <div className="text-lg font-mono" style={{ color: 'var(--text-primary)' }}>
            {formatDuration(metrics.durationMs)}
          </div>
        </div>
        <div>
          <div className="text-xs mb-1" style={{ color: 'var(--text-secondary)' }}>Spans</div>
          <div className="text-lg font-mono" style={{ color: 'var(--text-primary)' }}>
            {metrics.totalSpans}
          </div>
        </div>
        <div>
          <div className="text-xs mb-1" style={{ color: 'var(--text-secondary)' }}>Status</div>
          <StatusBadge status={metrics.status} />
        </div>
      </div>
    </div>
  )
}

function TraceCompare({ onLogout }) {
  const { traceId1, traceId2 } = useParams()
  const navigate = useNavigate()
  const [selectedSpan, setSelectedSpan] = useState(null)
  const leftQuery = useTraceDetail(traceId1)
  const rightQuery = useTraceDetail(traceId2)

  const leftMetrics = useMemo(() => getTraceMetrics(leftQuery.data), [leftQuery.data])
  const rightMetrics = useMemo(() => getTraceMetrics(rightQuery.data), [rightQuery.data])
  const { leftComparison, rightComparison } = useMemo(
    () => buildComparison(leftMetrics.spans, rightMetrics.spans),
    [leftMetrics.spans, rightMetrics.spans]
  )

  const isLoading = leftQuery.isLoading || rightQuery.isLoading
  const isError = leftQuery.isError || rightQuery.isError

  return (
    <div style={{ backgroundColor: 'var(--bg-primary)', minHeight: '100vh' }}>
      <div className="border-b px-8 py-5 flex items-center justify-between"
        style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg-secondary)' }}>
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate('/dashboard')}
            className="text-sm px-3 py-1.5 rounded-lg border transition-colors"
            style={{ borderColor: 'var(--border)', color: 'var(--text-secondary)' }}
          >
            Back
          </button>
          <span className="text-xl font-bold" style={{ color: 'var(--text-primary)' }}>
            Trace<span style={{ color: 'var(--accent-cyan)' }}>Flow</span>
          </span>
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
        >
          Logout
        </button>
      </div>

      <div className="px-8 py-8 max-w-7xl mx-auto">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold mb-1" style={{ color: 'var(--text-primary)' }}>
              Trace Comparison
            </h1>
            <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
              Orange marks services that only appear in one trace. Red marks services more than 2x slower than their peer.
            </p>
          </div>
        </div>

        {isLoading && (
          <div className="text-sm font-mono text-center py-16" style={{ color: 'var(--text-secondary)' }}>
            loading traces for comparison...
          </div>
        )}

        {isError && (
          <div className="text-sm font-mono text-center py-16 rounded-xl border"
            style={{
              color: 'var(--error)',
              borderColor: 'var(--error-dim)',
              backgroundColor: 'var(--error-dim)'
            }}>
            one or both traces could not be loaded
          </div>
        )}

        {!isLoading && !isError && leftQuery.data && rightQuery.data && (
          <>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mb-5">
              <TraceSummaryCard title="Trace A" traceId={traceId1} metrics={leftMetrics} />
              <TraceSummaryCard title="Trace B" traceId={traceId2} metrics={rightMetrics} />
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-2 gap-5 items-start">
              <WaterfallChart
                traceDetail={leftQuery.data}
                onSelectSpan={setSelectedSpan}
                comparisonByService={leftComparison}
                compact
              />
              <WaterfallChart
                traceDetail={rightQuery.data}
                onSelectSpan={setSelectedSpan}
                comparisonByService={rightComparison}
                compact
              />
            </div>
          </>
        )}
      </div>

      <SpanDetailPanel
        span={selectedSpan}
        onClose={() => setSelectedSpan(null)}
      />
    </div>
  )
}

export default TraceCompare
