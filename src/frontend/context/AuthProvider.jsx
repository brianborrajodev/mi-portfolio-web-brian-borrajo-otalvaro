import { useCallback, useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { AuthContext } from '../hooks/useAuth.js'

function apiUrl(path) {
  return `${import.meta.env?.VITE_API_URL}${path}`
}

export default function AuthProvider({ children }) {
  const { search } = useLocation()
  const authResult = new URLSearchParams(search).get('auth')
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    fetch(apiUrl('/api/auth/me'), { credentials: 'include' })
      .then((response) => (response.ok ? response.json() : { authenticated: false }))
      .then((data) => {
        if (active) setUser(data.authenticated ? data.user : null)
      })
      .catch(() => {
        if (active) setUser(null)
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [authResult])

  const refresh = useCallback(async () => {
    const response = await fetch(apiUrl('/api/auth/me'), { credentials: 'include' })
    if (!response.ok) {
      setUser(null)
      return null
    }
    const data = await response.json()
    const nextUser = data.authenticated ? data.user : null
    setUser(nextUser)
    return nextUser
  }, [])

  const startOAuth = useCallback((provider, mode = 'login', turnstileTicket = '') => {
    const currentUrl = new URL(window.location.href)
    currentUrl.searchParams.delete('auth')
    currentUrl.searchParams.delete('auth_error')
    currentUrl.searchParams.delete('mode')
    const next = `${currentUrl.pathname}${currentUrl.search}${currentUrl.hash}`
    const params = new URLSearchParams({ mode, next })
    if (turnstileTicket) params.set('turnstile_ticket', turnstileTicket)
    window.location.assign(apiUrl(`/auth/${provider}/login?${params}`))
  }, [])

  const logout = useCallback(async () => {
    const response = await fetch(apiUrl('/api/auth/logout'), {
      method: 'POST',
      credentials: 'include',
    })
    if (!response.ok) throw new Error('No se pudo cerrar la sesión en el servidor.')
    setUser(null)
  }, [])

  return (
    <AuthContext.Provider value={{ user, loading, refresh, startOAuth, logout }}>
      {children}
    </AuthContext.Provider>
  )
}
