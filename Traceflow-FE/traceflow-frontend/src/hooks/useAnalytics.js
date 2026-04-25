import { useQuery } from '@tanstack/react-query'
import {
  fetchAverageLatency,
  fetchErrorRate,
  fetchFailingServices,
  fetchServiceDependencyMap,
  fetchSlowTraces,
  fetchTraceSummary
} from '../api/analyticsApi'

export function useErrorRate(params) {
  return useQuery({
    queryKey: ['analytics', 'error-rate', params],
    queryFn: () => fetchErrorRate(params),
    enabled: !!params?.serviceName
  })
}

export function useAverageLatency(params) {
  return useQuery({
    queryKey: ['analytics', 'latency', params],
    queryFn: () => fetchAverageLatency(params),
    enabled: !!params?.serviceName
  })
}

export function useFailingServices(params = {}) {
  return useQuery({
    queryKey: ['analytics', 'failing-services', params],
    queryFn: () => fetchFailingServices(params)
  })
}

export function useTraceSummary(params = {}) {
  return useQuery({
    queryKey: ['analytics', 'trace-summary', params],
    queryFn: () => fetchTraceSummary(params)
  })
}

export function useSlowTraces(params = {}) {
  return useQuery({
    queryKey: ['analytics', 'slow-traces', params],
    queryFn: () => fetchSlowTraces(params)
  })
}

export function useServiceDependencyMap(params = {}) {
  return useQuery({
    queryKey: ['analytics', 'dependency-map', params],
    queryFn: () => fetchServiceDependencyMap(params)
  })
}
