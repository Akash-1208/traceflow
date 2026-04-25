import { useQuery } from '@tanstack/react-query'
import { fetchTraces, fetchTraceById, fetchServiceNames } from '../api/traceApi'

// filters object is passed in from Dashboard
export function useTraces(filters = {}) {
  return useQuery({
    queryKey: ['traces', filters], // key changes when filters change → auto refetch
    queryFn: () => fetchTraces(filters),
    refetchInterval: 5000
  })
}

export function useTraceDetail(traceId) {
  return useQuery({
    queryKey: ['traces', traceId],
    queryFn: () => fetchTraceById(traceId),
    enabled: !!traceId
  })
}

export function useServiceNames() {
  return useQuery({
    queryKey: ['services'],
    queryFn: fetchServiceNames,
    staleTime: 30000 // service names don't change often, cache for 30s
  })
}