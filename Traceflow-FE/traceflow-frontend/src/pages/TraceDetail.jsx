import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import FlowDiagram from '../components/FlowDiagram'
import WaterfallChart from '../components/WaterfallChart'
import SpanDetailPanel from '../components/SpanDetailPanel'
import { useTraceDetail } from '../hooks/useTraces'

function TraceDetail({ onLogout }) {
  const { traceId } = useParams()
  const navigate = useNavigate()
  const { data: traceDetail, isLoading, isError } = useTraceDetail(traceId)
  const [selectedSpan, setSelectedSpan] = useState(null)
  const [activeView, setActiveView] = useState('flow')

  return (
    <div style={{ backgroundColor: 'var(--bg-primary)', minHeight: '100vh' }}>

      {/* Header */}
      {/* Header */}
<div className="border-b px-8 py-5 flex items-center justify-between"
  style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg-secondary)' }}>
  
  {/* Left side */}
  <div className="flex items-center gap-4">
    <button
      onClick={() => navigate('/dashboard')}
      className="text-sm px-3 py-1.5 rounded-lg border transition-colors"
      style={{ borderColor: 'var(--border)', color: 'var(--text-secondary)' }}
      onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--accent-cyan)'}
      onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border)'}
    >
      ← Back
    </button>
    <span className="text-xl font-bold" style={{ color: 'var(--text-primary)' }}>
      Trace<span style={{ color: 'var(--accent-cyan)' }}>Flow</span>
    </span>
  </div>

  {/* Right side */}
  <div className="flex items-center gap-3">
    <span className="text-sm font-mono" style={{ color: 'var(--text-secondary)' }}>
      {traceId}
    </span>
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
</div>

      {/* Content */}
      <div className="px-8 py-8 max-w-6xl mx-auto">

        {isLoading && (
          <div className="text-sm font-mono text-center py-16"
            style={{ color: 'var(--text-secondary)' }}>
            reconstructing trace...
          </div>
        )}

        {isError && (
          <div className="text-sm font-mono text-center py-16 rounded-xl border"
            style={{ color: 'var(--error)', borderColor: 'var(--error-dim)',
              backgroundColor: 'var(--error-dim)' }}>
            trace not found or backend unreachable
          </div>
        )}

        {!isLoading && !isError && traceDetail && (
          <>
            <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
              <div>
                <h1 className="text-2xl font-semibold mb-1"
                  style={{ color: 'var(--text-primary)' }}>
                  Request Journey
                </h1>
                <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                  {traceDetail.totalSpans} services involved
                </p>
              </div>

              <div
                className="inline-flex rounded-lg border p-1"
                style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg-secondary)' }}
              >
                <button
                  type="button"
                  onClick={() => setActiveView('flow')}
                  className="px-3 py-1.5 rounded-md text-sm transition-colors"
                  style={{
                    backgroundColor: activeView === 'flow' ? 'var(--bg-hover)' : 'transparent',
                    color: activeView === 'flow' ? 'var(--text-primary)' : 'var(--text-secondary)'
                  }}
                >
                  Flow
                </button>
                <button
                  type="button"
                  onClick={() => setActiveView('waterfall')}
                  className="px-3 py-1.5 rounded-md text-sm transition-colors"
                  style={{
                    backgroundColor: activeView === 'waterfall' ? 'var(--bg-hover)' : 'transparent',
                    color: activeView === 'waterfall' ? 'var(--text-primary)' : 'var(--text-secondary)'
                  }}
                >
                  Waterfall
                </button>
              </div>
            </div>

            {activeView === 'flow' ? (
              <FlowDiagram
                traceDetail={traceDetail}
                onSelectSpan={setSelectedSpan}
              />
            ) : (
              <WaterfallChart
                traceDetail={traceDetail}
                onSelectSpan={setSelectedSpan}
              />
            )}
          </>
        )}
      </div>

      {/* Slide-over panel */}
      <SpanDetailPanel
        span={selectedSpan}
        onClose={() => setSelectedSpan(null)}
      />
    </div>
  )
}

export default TraceDetail
