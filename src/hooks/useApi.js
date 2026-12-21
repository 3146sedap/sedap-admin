import { useCallback, useEffect, useRef, useState } from 'react'

export function useApi(fetcher, deps = [], options = {}) {
  const { immediate = true, initialData = null } = options
  const [data, setData] = useState(initialData)
  const [loading, setLoading] = useState(Boolean(immediate))
  const [error, setError] = useState(null)
  const mountedRef = useRef(true)
  const fetcherRef = useRef(fetcher)

  useEffect(() => {
    fetcherRef.current = fetcher
  }, [fetcher])

  useEffect(() => {
    mountedRef.current = true
    return () => {
      mountedRef.current = false
    }
  }, [])

  const execute = useCallback(async (...args) => {
    setLoading(true)
    setError(null)
    try {
      const result = await fetcherRef.current(...args)
      if (mountedRef.current) {
        setData(result)
      }
      return result
    } catch (err) {
      if (mountedRef.current) {
        setError(err?.message || "Ma'lumot yuklashda xatolik yuz berdi")
      }
      throw err
    } finally {
      if (mountedRef.current) {
        setLoading(false)
      }
    }
  }, [])

  const depsKey = JSON.stringify(deps)

  useEffect(() => {
    if (!immediate) return undefined
    let active = true
    fetcherRef
      .current()
      .then((result) => {
        if (active && mountedRef.current) {
          setData(result)
          setError(null)
        }
      })
      .catch((err) => {
        if (active && mountedRef.current) {
          setError(err?.message || "Ma'lumot yuklashda xatolik yuz berdi")
        }
      })
      .finally(() => {
        if (active && mountedRef.current) {
          setLoading(false)
        }
      })

    return () => {
      active = false
    }
  }, [immediate, depsKey])

  return {
    data,
    loading,
    error,
    refetch: execute,
    setData,
  }
}
