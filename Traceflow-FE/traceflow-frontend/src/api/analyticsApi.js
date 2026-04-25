import axios from 'axios'

const api = axios.create({
  baseURL: 'http://localhost:8080/api'
})

function buildTimeParams({ from, to } = {}) {
  const params = {}
  if (from) params.from = from
  if (to) params.to = to
  return params
}

export async function fetchErrorRate({ serviceName, from, to }) {
  const response = await api.get('/analytics/error-rate', {
    params: { serviceName, ...buildTimeParams({ from, to }) }
  })
  return response.data
}

export async function fetchAverageLatency({ serviceName, from, to }) {
  const response = await api.get('/analytics/latency', {
    params: { serviceName, ...buildTimeParams({ from, to }) }
  })
  return response.data
}

export async function fetchFailingServices({ thresholdPercent = 5, from, to } = {}) {
  const response = await api.get('/analytics/failing-services', {
    params: { thresholdPercent, ...buildTimeParams({ from, to }) }
  })
  return response.data
}

export async function fetchTraceSummary({ status, from, to } = {}) {
  const response = await api.get('/analytics/trace-summary', {
    params: { status, ...buildTimeParams({ from, to }) }
  })
  return response.data
}

export async function fetchSlowTraces({ thresholdMs = 1000, from, to } = {}) {
  const response = await api.get('/analytics/slow-traces', {
    params: { thresholdMs, ...buildTimeParams({ from, to }) }
  })
  return response.data
}

export async function fetchServiceDependencyMap({ from, to } = {}) {
  const response = await api.get('/analytics/dependency-map', {
    params: buildTimeParams({ from, to })
  })
  return response.data
}
