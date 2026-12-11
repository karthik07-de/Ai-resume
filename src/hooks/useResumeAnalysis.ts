import { useCallback, useEffect, useState } from 'react'
import type { AnalysisReport, ResumeHistoryItem } from '../types/resume'
import {
  analyzeResumeApi,
  deleteReportApi,
  fetchHistoryApi,
  getReportApi,
  type AnalyzeResumeParams,
  type ProgressFn,
} from '../services/resumeService'
import { extractApiErrorMessage } from '../services/api'

/** Runs resume analysis through the authenticated backend. */
export function useResumeAnalysis() {
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [progress, setProgress] = useState(0)
  const [error, setError] = useState<string | null>(null)
  const [report, setReport] = useState<AnalysisReport | null>(null)

  const analyze = useCallback(
    async (params: AnalyzeResumeParams, onProgress?: ProgressFn) => {
      setIsAnalyzing(true)
      setProgress(0)
      setError(null)
      try {
        const result = await analyzeResumeApi(params, (fraction) => {
          setProgress(fraction)
          onProgress?.(fraction)
        })
        setReport(result)
        return result
      } catch (err) {
        setError(extractApiErrorMessage(err))
        return null
      } finally {
        setIsAnalyzing(false)
      }
    },
    [],
  )

  return { analyze, isAnalyzing, progress, error, report, setError }
}

export function useResumeHistory() {
  const [history, setHistory] = useState<ResumeHistoryItem[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const refresh = useCallback(async () => {
    setIsLoading(true)
    setError(null)
    try {
      setHistory(await fetchHistoryApi())
    } catch (err) {
      setError(extractApiErrorMessage(err))
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    void refresh()
  }, [refresh])

  const remove = useCallback(
    async (id: string) => {
      await deleteReportApi(id)
      setHistory((prev) => prev.filter((item) => item.id !== id))
    },
    [],
  )

  return { history, isLoading, error, refresh, remove }
}

export function useReport(id: string | undefined) {
  const [report, setReport] = useState<AnalysisReport | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    if (!id) {
      setReport(null)
      setIsLoading(false)
      return
    }
    setIsLoading(true)
    setError(null)
    getReportApi(id)
      .then((result) => {
        if (!cancelled) setReport(result)
      })
      .catch((err: unknown) => {
        if (!cancelled) setError(extractApiErrorMessage(err))
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [id])

  return { report, isLoading, error }
}
