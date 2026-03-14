import axios from 'axios'

const api = axios.create({
  baseURL: 'http://localhost:8080/api'
})

export function fetchTraces() {
  return api.get('/traces').then(res => res.data)
}

export function fetchTraceById(traceId) {
  return api.get(`/traces/${traceId}`).then(res => res.data)
}