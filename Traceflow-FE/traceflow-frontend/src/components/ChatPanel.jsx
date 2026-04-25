import { useEffect, useMemo, useState } from 'react'
import ReactMarkdown from 'react-markdown'
import { sendChatMessage } from '../api/chatApi'

function createSessionId() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID()
  }
  return `chat-${Date.now()}-${Math.random().toString(16).slice(2)}`
}

function getInitialSessionId() {
  const existing = localStorage.getItem('traceflow_chat_session')
  if (existing) return existing

  const sessionId = createSessionId()
  localStorage.setItem('traceflow_chat_session', sessionId)
  return sessionId
}

function ChatPanel() {
  const [isOpen, setIsOpen] = useState(false)
  const [sessionId, setSessionId] = useState(getInitialSessionId)
  const [input, setInput] = useState('')
  const [isSending, setIsSending] = useState(false)
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: 'Hi, I am Tracy. Ask me about error rates, slow traces, latency, failing services, or service dependencies.'
    }
  ])

  const canSend = input.trim().length > 0 && !isSending
  const examples = useMemo(() => [
    'Which services are failing?',
    'Show slow traces above 1000ms',
    'What is the dependency map?',
    'What is the latency for DemoService1?'
  ], [])

  const markdownComponents = useMemo(() => ({
    p: ({ children }) => (
      <p style={{ margin: '0 0 8px', color: 'inherit' }}>{children}</p>
    ),
    strong: ({ children }) => (
      <strong style={{ color: 'var(--text-primary)', fontWeight: 700 }}>{children}</strong>
    ),
    ul: ({ children }) => (
      <ul style={{ margin: '4px 0 8px', paddingLeft: '18px' }}>{children}</ul>
    ),
    ol: ({ children }) => (
      <ol style={{ margin: '4px 0 8px', paddingLeft: '18px' }}>{children}</ol>
    ),
    li: ({ children }) => (
      <li style={{ margin: '3px 0', color: 'inherit' }}>{children}</li>
    ),
    code: ({ children }) => (
      <code
        style={{
          backgroundColor: 'var(--bg-card)',
          border: '1px solid var(--border)',
          borderRadius: '4px',
          color: 'var(--accent-cyan)',
          fontFamily: 'monospace',
          fontSize: '12px',
          padding: '1px 4px'
        }}
      >
        {children}
      </code>
    )
  }), [])

  useEffect(() => {
    if (sessionId) {
      localStorage.setItem('traceflow_chat_session', sessionId)
    }
  }, [sessionId])

  async function handleSubmit(event) {
    event.preventDefault()
    if (!canSend) return

    const userMessage = input.trim()
    const conversationHistory = messages.map(message => ({
      role: message.role,
      content: message.content
    }))

    setInput('')
    setMessages(current => [...current, { role: 'user', content: userMessage }])
    setIsSending(true)

    try {
      const data = await sendChatMessage({
        sessionId,
        message: userMessage,
        conversationHistory
      })
      if (data.sessionId && data.sessionId !== sessionId) {
        setSessionId(data.sessionId)
      }
      setMessages(current => [...current, { role: 'assistant', content: data.response }])
    } catch {
      setMessages(current => [
        ...current,
        {
          role: 'assistant',
          content: '**Tracy could not reach the chat service.** Check that the backend is running and the API key is configured.'
        }
      ])
    } finally {
      setIsSending(false)
    }
  }

  function startNewSession() {
    const nextSessionId = createSessionId()
    setSessionId(nextSessionId)
    setMessages([
      {
        role: 'assistant',
        content: 'New chat started. What should we investigate?'
      }
    ])
  }

  function applyExample(example) {
    setInput(example)
    setIsOpen(true)
  }

  return (
    <>
      {isOpen && (
        <div
          className="fixed right-6 bottom-24 z-50 border shadow-2xl"
          style={{
            width: 'min(420px, calc(100vw - 32px))',
            height: 'min(620px, calc(100vh - 128px))',
            borderColor: 'var(--border)',
            backgroundColor: 'var(--bg-card)',
            borderRadius: '12px',
            overflow: 'hidden',
            display: 'flex',
            flexDirection: 'column',
            boxShadow: '0 24px 80px rgba(0, 0, 0, 0.35)'
          }}
        >
          <div
            className="px-4 py-3 border-b flex items-center justify-between"
            style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg-secondary)' }}
          >
            <div>
              <div className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
                Tracy
              </div>
              <div className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                TraceFlow observability assistant
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={startNewSession}
                className="text-xs px-2 py-1 rounded border"
                style={{
                  borderColor: 'var(--border)',
                  color: 'var(--text-secondary)',
                  backgroundColor: 'transparent'
                }}
              >
                New
              </button>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="text-lg leading-none px-2 py-1 rounded"
                style={{ color: 'var(--text-secondary)', backgroundColor: 'transparent', border: 0 }}
              >
                x
              </button>
            </div>
          </div>

          <div className="px-4 py-3 border-b" style={{ borderColor: 'var(--border)' }}>
            <div className="flex flex-wrap gap-2">
              {examples.map(example => (
                <button
                  key={example}
                  type="button"
                  onClick={() => applyExample(example)}
                  className="text-xs px-2 py-1 rounded-full border"
                  style={{
                    borderColor: 'var(--border)',
                    color: 'var(--text-secondary)',
                    backgroundColor: 'var(--bg-secondary)'
                  }}
                >
                  {example}
                </button>
              ))}
            </div>
          </div>

          <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
            {messages.map((message, index) => {
              const isUser = message.role === 'user'
              return (
                <div
                  key={`${message.role}-${index}`}
                  className="flex"
                  style={{ justifyContent: isUser ? 'flex-end' : 'flex-start' }}
                >
                  <div
                    className="text-sm leading-relaxed"
                    style={{
                      maxWidth: '86%',
                      borderRadius: '10px',
                      padding: '10px 12px',
                      whiteSpace: 'pre-wrap',
                      backgroundColor: isUser ? 'var(--accent-cyan)' : 'var(--bg-secondary)',
                      color: isUser ? 'var(--bg-primary)' : 'var(--text-primary)',
                      border: isUser ? '1px solid var(--accent-cyan)' : '1px solid var(--border)'
                    }}
                  >
                    {isUser ? (
                      message.content
                    ) : (
                      <div style={{ color: 'var(--text-primary)' }}>
                        <ReactMarkdown components={markdownComponents}>
                          {message.content}
                        </ReactMarkdown>
                      </div>
                    )}
                  </div>
                </div>
              )
            })}

            {isSending && (
              <div className="flex justify-start">
                <div
                  className="text-xs font-mono"
                  style={{
                    color: 'var(--text-secondary)',
                    backgroundColor: 'var(--bg-secondary)',
                    border: '1px solid var(--border)',
                    borderRadius: '10px',
                    padding: '9px 11px',
                    animation: 'pulse 1.4s ease-in-out infinite'
                  }}
                >
                  <span style={{ color: 'var(--accent-cyan)' }}>⚙</span>
                  {' '}Checking your traces...
                </div>
              </div>
            )}
          </div>

          <form
            onSubmit={handleSubmit}
            className="border-t p-3 flex items-end gap-2"
            style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg-secondary)' }}
          >
            <textarea
              value={input}
              onChange={event => setInput(event.target.value)}
              onKeyDown={event => {
                if (event.key === 'Enter' && !event.shiftKey) {
                  event.preventDefault()
                  handleSubmit(event)
                }
              }}
              placeholder="Ask about your traces..."
              rows={2}
              style={{
                flex: 1,
                resize: 'none',
                backgroundColor: 'var(--bg-card)',
                border: '1px solid var(--border)',
                borderRadius: '8px',
                color: 'var(--text-primary)',
                padding: '9px 10px',
                outline: 'none',
                fontSize: '14px'
              }}
            />
            <button
              type="submit"
              disabled={!canSend}
              className="px-4 py-2 rounded-lg text-sm font-medium"
              style={{
                border: '1px solid var(--accent-cyan)',
                backgroundColor: canSend ? 'var(--accent-cyan)' : 'transparent',
                color: canSend ? 'var(--bg-primary)' : 'var(--text-secondary)',
                cursor: canSend ? 'pointer' : 'not-allowed'
              }}
            >
              Send
            </button>
          </form>
        </div>
      )}

      <button
        type="button"
        onClick={() => setIsOpen(current => !current)}
        className="fixed right-6 bottom-6 z-50 border shadow-xl"
        style={{
          width: '56px',
          height: '56px',
          borderRadius: '50%',
          borderColor: 'var(--accent-cyan)',
          backgroundColor: 'var(--accent-cyan)',
          color: 'var(--bg-primary)',
          fontWeight: 700,
          fontSize: '18px',
          cursor: 'pointer',
          boxShadow: '0 16px 44px rgba(6, 182, 212, 0.22)'
        }}
        aria-label="Open Tracy chat"
      >
        <span aria-hidden="true" style={{ fontSize: '24px', lineHeight: 1 }}>🤖</span>
      </button>
    </>
  )
}

export default ChatPanel
