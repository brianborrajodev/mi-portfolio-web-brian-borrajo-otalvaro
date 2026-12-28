import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth.js'

const AUTH_ERRORS = {
  config_missing: 'El acceso con OAuth todavía no está configurado en el servidor.',
  provider_denied: 'Cancelaste la autorización en el proveedor.',
  invalid_state: 'La solicitud de acceso caducó o no es válida. Inténtalo de nuevo.',
  oauth_failed: 'No se pudo completar la autenticación con el proveedor. Inténtalo de nuevo.',
  provider_not_supported: 'Proveedor de autenticación no admitido.',
  rate_limited: 'Demasiados intentos. Espera un momento antes de volver a intentarlo.',
  turnstile_required: 'Completa la verificación de seguridad antes de iniciar sesión.',
}

const GITHUB_PATH = 'M12 .9a11.1 11.1 0 0 0-3.51 21.63c.55.1.76-.24.76-.53v-2.05c-3.1.67-3.76-1.32-3.76-1.32-.5-1.3-1.23-1.65-1.23-1.65-1.01-.69.08-.68.08-.68 1.12.08 1.71 1.15 1.71 1.15 1 1.7 2.62 1.21 3.26.93.1-.72.39-1.21.71-1.49-2.48-.28-5.09-1.24-5.09-5.53 0-1.22.44-2.22 1.15-3-.12-.28-.5-1.42.11-2.96 0 0 .94-.3 3.05 1.15a10.6 10.6 0 0 1 5.55 0c2.11-1.45 3.05-1.15 3.05-1.15.61 1.54.23 2.68.11 2.96.72.78 1.15 1.78 1.15 3 0 4.3-2.62 5.24-5.11 5.52.4.35.76 1.03.76 2.08V22c0 .29.2.63.77.52A11.1 11.1 0 0 0 12 .9Z'
const LINKEDIN_PATH = 'M5.2 3a2.2 2.2 0 1 1-4.4 0 2.2 2.2 0 0 1 4.4 0ZM1 7h4v16H1V7Zm6.5 0h3.8v2.2h.06C11.9 7.9 13.4 6.6 16 6.6c4.2 0 5 2.8 5 6.5V23h-4v-8.8c0-2.1 0-4.7-2.9-4.7s-3.4 2.3-3.4 4.6V23h-4V7Z'

const providerButtonBase = 'grid w-full cursor-pointer grid-cols-[1.25rem_11.5rem] items-center justify-center gap-3 border-2 py-3 pl-[31px] pr-px text-left font-mono text-xs font-bold shadow-[4px_4px_0_#020611] transition-colors active:translate-x-[2px] active:translate-y-[2px] active:shadow-[2px_2px_0_#020611] focus-visible:outline-2 focus-visible:outline-offset-2 day:shadow-[4px_4px_0_#70c8ff]'

const providers = [
  {
    id: 'github',
    label: 'Continuar con GitHub',
    path: GITHUB_PATH,
    className: `${providerButtonBase} border-[#24292f] bg-[#24292f] text-white hover:border-[#444c56] hover:bg-[#444c56] focus-visible:outline-[#f0f6fc] day:border-[#24292f] day:bg-[#24292f] day:text-white day:hover:border-[#444c56] day:hover:bg-[#444c56]`,
  },
  {
    id: 'linkedin',
    label: 'Continuar con LinkedIn',
    path: LINKEDIN_PATH,
    className: `${providerButtonBase} border-[#0A66C2] bg-[#0A66C2] text-white hover:border-[#004182] hover:bg-[#004182] focus-visible:outline-[#0A66C2] day:border-[#0A66C2] day:bg-[#0A66C2] day:text-white day:hover:border-[#004182] day:hover:bg-[#004182]`,
  },
]

export default function AuthModal({ open, onClose }) {
  const dialogRef = useRef(null)
  const turnstileRef = useRef(null)
  const turnstileWidgetRef = useRef(null)
  const location = useLocation()
  const navigate = useNavigate()
  const { loading, startOAuth } = useAuth()
  const [turnstileToken, setTurnstileToken] = useState('')
  const [turnstileError, setTurnstileError] = useState('')
  const [oauthPending, setOauthPending] = useState(false)
  const turnstileSiteKey = import.meta.env.VITE_TURNSTILE_SITE_KEY

  const searchParams = new URLSearchParams(location.search)
  const authError = searchParams.get('auth_error')
  const authResult = searchParams.get('auth')
  const errorMessage = authError ? (AUTH_ERRORS[authError] ?? AUTH_ERRORS.oauth_failed) : ''
  const successMessage = authResult === 'registered'
    ? '¡Cuenta creada! Ya has iniciado sesión.'
    : authResult === 'success'
      ? '¡Bienvenido de nuevo! Has iniciado sesión.'
      : ''
  const isOpen = open || Boolean(authError)

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (isOpen && !dialog.open) dialog.showModal()
    if (!isOpen && dialog.open) dialog.close()
  }, [isOpen])

  useEffect(() => {
    if (!isOpen || !turnstileSiteKey || !turnstileRef.current) return undefined

    let active = true
    let script = document.querySelector('script[src^="https://challenges.cloudflare.com/turnstile/v0/api.js"]')
    const renderWidget = () => {
      if (!active || !window.turnstile || !turnstileRef.current || turnstileWidgetRef.current !== null) return
      turnstileWidgetRef.current = window.turnstile.render(turnstileRef.current, {
        sitekey: turnstileSiteKey,
        theme: document.documentElement.classList.contains('day-mode') ? 'light' : 'dark',
        callback: (token) => {
          setTurnstileToken(token)
          setTurnstileError('')
        },
        'expired-callback': () => setTurnstileToken(''),
        'error-callback': () => {
          setTurnstileToken('')
          setTurnstileError('No se pudo completar Turnstile. Recarga la verificación e inténtalo de nuevo.')
        },
      })
    }

    if (window.turnstile) {
      renderWidget()
    } else {
      if (!script) {
        script = document.createElement('script')
        script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'
        script.async = true
        script.defer = true
        document.head.appendChild(script)
      }
      script.addEventListener('load', renderWidget)
      script.addEventListener('error', () => setTurnstileError('No se pudo cargar la verificación de seguridad.'))
    }

    return () => {
      active = false
      script?.removeEventListener('load', renderWidget)
      if (turnstileWidgetRef.current !== null && window.turnstile) {
        window.turnstile.remove(turnstileWidgetRef.current)
        turnstileWidgetRef.current = null
      }
      setTurnstileToken('')
    }
  }, [isOpen, turnstileSiteKey])

  const clearAuthParams = () => {
    const params = new URLSearchParams(location.search)
    params.delete('auth')
    params.delete('auth_error')
    params.delete('mode')
    const query = params.toString()
    navigate(`${location.pathname}${query ? `?${query}` : ''}${location.hash}`, { replace: true })
  }

  const handleClose = () => {
    clearAuthParams()
    onClose()
  }

  const handleOAuth = async (provider) => {
    if (!turnstileToken || oauthPending) return
    setOauthPending(true)
    setTurnstileError('')
    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/api/auth/turnstile/verify`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token: turnstileToken }),
      })
      const data = await response.json().catch(() => ({}))
      if (!response.ok) throw new Error('verification_failed')
      startOAuth(provider, 'login', data.ticket)
    } catch {
      setTurnstileError('No se pudo verificar Turnstile. Vuelve a completar la verificación.')
      setTurnstileToken('')
      if (turnstileWidgetRef.current !== null && window.turnstile) window.turnstile.reset(turnstileWidgetRef.current)
    } finally {
      setOauthPending(false)
    }
  }

  return (
    <>
      <dialog
        ref={dialogRef}
        aria-labelledby="auth-modal-title"
        onCancel={(event) => {
          event.preventDefault()
          handleClose()
        }}
        onClick={(event) => {
          if (event.target === dialogRef.current) handleClose()
        }}
        className="theme-dialog fixed inset-0 m-auto max-h-[90dvh] w-[min(92vw,27rem)] overflow-y-auto border-2 border-[#53bfff] bg-[#07152e] p-5 text-[#e8efff] shadow-[8px_8px_0_#020611] backdrop:bg-black/80 day:border-[#1e4973] day:bg-[#f8fbff] day:text-[#12243b] day:shadow-[8px_8px_0_#70c8ff] sm:p-7"
      >
        <div className="grid grid-cols-[2rem_1fr_2rem] items-start gap-3">
          <span aria-hidden="true" />
          <h2 id="auth-modal-title" className="text-center font-arcade text-[clamp(0.65rem,2.7vw,1rem)] leading-6 text-[#9be0ff] day:text-[#123a5a] day:[-webkit-text-stroke:0]!">
            INICIAR SESIÓN
          </h2>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Cerrar ventana de acceso"
            className="cursor-pointer justify-self-end border border-red-500/80 bg-red-300/75 px-2.5 py-1.5 font-mono text-xs text-red-950 transition-colors hover:bg-red-400/85 day:border-red-700 day:bg-red-100 day:text-red-950! day:hover:bg-red-200"
          >
            ×
          </button>
        </div>

        <p className="mt-3 font-mono text-xs leading-6 text-slate-300 day:text-slate-700">
          Accede con tu cuenta de GitHub o LinkedIn. Si aún no tienes cuenta, se creará automáticamente.
        </p>

        {errorMessage && (
          <p role="alert" className="mt-4 border border-red-500 bg-red-950/70 px-3 py-2 font-mono text-xs leading-5 text-red-200 day:bg-red-100 day:text-red-900">
            {errorMessage}
          </p>
        )}

        <div className="mt-5 flex min-h-[65px] justify-center">
          {turnstileSiteKey ? <div ref={turnstileRef} /> : <p role="alert" className="self-center text-center font-mono text-[10px] text-amber-200 day:text-amber-800">Falta configurar VITE_TURNSTILE_SITE_KEY.</p>}
        </div>

        {turnstileError && <p role="alert" className="mt-3 text-center font-mono text-[10px] text-red-300 day:text-red-800">{turnstileError}</p>}

        {loading ? (
          <p className="mt-6 text-center font-mono text-xs text-cyan-300 day:text-sky-800">Cargando estado de la sesión...</p>
        ) : (
          <div className="mt-5 flex flex-col gap-3">
            {providers.map((provider) => (
              <button key={provider.id} type="button" disabled={!turnstileToken || oauthPending} onClick={() => handleOAuth(provider.id)} className={`${provider.className} day:text-white! disabled:cursor-not-allowed disabled:opacity-50`}>
                <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5 shrink-0 fill-current"><path d={provider.path} /></svg>
                <span>{provider.label}</span>
              </button>
            ))}
          </div>
        )}

        <p className="mt-5 border-t border-[#287ec0] pt-4 font-mono text-[10px] leading-5 text-slate-400 day:border-[#a8bfd5] day:text-slate-600">
          Usamos OAuth para verificar tu identidad; no guardamos contraseñas.
        </p>
      </dialog>

      {successMessage && createPortal(
        <div role="status" className="fixed right-4 bottom-4 z-[9999] flex max-w-[min(90vw,22rem)] items-center gap-3 border-2 border-green-400 bg-[#07152e] px-4 py-3 font-mono text-xs text-green-200 shadow-[4px_4px_0_#020611] day:bg-[#f8fbff] day:text-green-900 day:shadow-[4px_4px_0_#70c8ff]">
          <span>{successMessage}</span>
          <button type="button" onClick={clearAuthParams} aria-label="Cerrar aviso" className="cursor-pointer px-1 font-bold hover:underline">
            ×
          </button>
        </div>,
        document.body,
      )}
    </>
  )
}
