import { useCallback } from 'react'
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  useNodesState,
  useEdgesState,
  addEdge,
  Handle,
  Position
} from '@xyflow/react'
import '@xyflow/react/dist/style.css'

// ─── Custom Node Component ───────────────────────────────────────────────────

function ServiceNode({ data }) {
  const isError = data.status === 'ERROR'
  const isOk = data.status === 'OK'

  return (
    <div
      onClick={() => data.onSelectSpan && data.onSelectSpan(data)}
      className="rounded-xl border px-5 py-4 min-w-48 relative"
      style={{
        backgroundColor: 'var(--node-bg)',
        borderColor: isError ? 'var(--error)' : isOk ? 'var(--success)' : 'var(--border-bright)',
        boxShadow: isError
          ? '0 0 20px rgba(239,68,68,0.15)'
          : isOk
          ? '0 0 20px rgba(16,185,129,0.10)'
          : 'none'
      }}
    >
      {/* Top handle — where incoming arrows connect */}
      <Handle type="target" position={Position.Top} style={{ background: 'var(--border-bright)' }} />

      {/* Status indicator dot */}
      <div className="flex items-center gap-2 mb-2">
        <div
          className={`w-2 h-2 rounded-full ${isError ? 'animate-pulse' : ''}`}
          style={{ backgroundColor: isError ? 'var(--error)' : isOk ? 'var(--success)' : 'var(--text-secondary)' }}
        />
        <span className="text-xs font-mono" style={{ color: 'var(--text-secondary)' }}>
          {data.status}
        </span>
      </div>

      {/* Service name */}
      <div className="text-sm font-semibold mb-1" style={{ color: 'var(--text-primary)' }}>
        {data.serviceName}
      </div>

      {/* Operation name */}
      <div className="text-xs font-mono truncate mb-2" style={{ color: 'var(--accent-cyan)' }}>
        {data.operationName}
      </div>

      {/* Duration */}
      <div className="text-xs font-mono" style={{ color: 'var(--text-secondary)' }}>
        {data.durationMs}ms
      </div>

      {/* Error message if failed */}
      {isError && data.errorMessage && (
        <div className="mt-3 text-xs rounded-lg px-3 py-2"
          style={{ backgroundColor: 'var(--error-dim)', color: 'var(--error)' }}>
          {data.errorMessage}
        </div>
      )}

      {/* Bottom handle — where outgoing arrows start */}
      <Handle type="source" position={Position.Bottom} style={{ background: 'var(--border-bright)' }} />
    </div>
  )
}

// ─── Tree to Flat Arrays Conversion ──────────────────────────────────────────

function convertTreeToFlow(rootNode, onSelectSpan) {
  const nodes = []
  const edges = []

  function walk(spanNode, depth, indexAtDepth, parentId) {
    const id = spanNode.spanId
    const x = indexAtDepth * 280
    const y = depth * 200

    // Create the React Flow node
    nodes.push({
      id,
      type: 'serviceNode',
      position: { x, y },
      data: {
        spanId: spanNode.spanId,
        parentSpanId: spanNode.parentSpanId,
        serviceName: spanNode.serviceName,
        operationName: spanNode.operationName,
        startTime: spanNode.startTime,
        endTime: spanNode.endTime,
        durationMs: spanNode.durationMs,
        status: spanNode.status,
        errorMessage: spanNode.errorMessage,
        onSelectSpan
      }
    })

    // Create edge from parent to this node
    if (parentId) {
      edges.push({
        id: `${parentId}->${id}`,
        source: parentId,
        target: id,
        animated: true,
        style: { stroke: 'var(--border-bright)', strokeWidth: 2 }
      })
    }

    // Recurse into children
    spanNode.children.forEach((child, index) => {
      walk(child, depth + 1, index, id)
    })
  }

  walk(rootNode, 0, 0, null)
  return { nodes, edges }
}

// ─── Node Types Registration ──────────────────────────────────────────────────

const nodeTypes = { serviceNode: ServiceNode }

// ─── Main FlowDiagram Component ──────────────────────────────────────────────

function FlowDiagram({ traceDetail , onSelectSpan }) {
  const { nodes: initialNodes, edges: initialEdges } = convertTreeToFlow(traceDetail.rootNode, onSelectSpan)

  const [nodes, , onNodesChange] = useNodesState(initialNodes)
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges)

  const onConnect = useCallback(
    (params) => setEdges((eds) => addEdge(params, eds)),
    [setEdges]
  )

  return (
    <div style={{ width: '100%', height: '600px', borderRadius: '12px', overflow: 'hidden',
      border: '1px solid var(--border)' }}>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        nodeTypes={nodeTypes}
        fitView
        style={{ backgroundColor: 'var(--bg-secondary)' }}
      >
        <Background color="var(--border)" gap={24} />
        <Controls style={{ button: { backgroundColor: 'var(--bg-card)', border: 'var(--border)' } }} />
        <MiniMap
          style={{ backgroundColor: 'var(--bg-card)' }}
          nodeColor={(node) => {
            if (node.data.status === 'ERROR') return '#ef4444'
            if (node.data.status === 'OK') return '#10b981'
            return '#64748b'
          }}
        />
      </ReactFlow>
    </div>
  )
}

export default FlowDiagram
