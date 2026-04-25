import axios from 'axios'

// Create Axios instance
const api = axios.create({
  baseURL: 'http://localhost:8080/api'
})

// Fetch all traces with filters
export async function fetchTraces(filters = {}) {
  try {
    const params = {}

    if (filters.serviceName) params.serviceName = filters.serviceName
    if (filters.status && filters.status !== 'ALL') params.status = filters.status
    if (filters.from) params.from = filters.from
    if (filters.to) params.to = filters.to
    if (filters.search) params.search = filters.search

    const response = await api.get('/traces', { params })
    return response.data
  } catch (error) {
    console.error('Error fetching traces:', error)
    throw error
  }
}

// Fetch single trace by ID
export async function fetchTraceById(traceId) {
  try {
    const response = await api.get(`/traces/${traceId}`)
    return response.data
  } catch (error) {
    console.error('Error fetching trace by ID:', error)
    throw error
  }
}

// Fetch all service names (for dropdown)
export async function fetchServiceNames() {
  try {
    const response = await api.get('/traces/services')
    return response.data
  } catch (error) {
    console.error('Error fetching service names:', error)
    throw error
  }
}