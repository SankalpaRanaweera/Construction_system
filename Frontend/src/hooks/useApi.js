import { useState, useCallback } from 'react'
import api from '../services/api'
import toast from 'react-hot-toast'

export function useApi() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const request = useCallback(async (method, url, data = null, config = {}) => {
    setLoading(true)
    setError(null)
    try {
      const response = await api[method](url, data, config)
      return response.data
    } catch (err) {
      const message = err.response?.data?.message || 'Something went wrong'
      setError(message)
      toast.error(message)
      throw err
    } finally {
      setLoading(false)
    }
  }, [])

  return { loading, error, request }
}