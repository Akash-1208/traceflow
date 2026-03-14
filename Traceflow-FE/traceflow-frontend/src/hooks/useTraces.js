import { useQuery } from '@tanstack/react-query'
import { fetchTraces, fetchTraceById } from '../api/traceApi'

export function useTraces() {
  return useQuery({
    queryKey: ['traces'],
    queryFn: fetchTraces,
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