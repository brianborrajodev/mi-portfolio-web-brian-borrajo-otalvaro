import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth.js'
import AuthModal from './AuthModal.jsx'
import routes from '../routes.jsx'

function PixelMoon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 16 16" className="h-5 w-5" shapeRendering="crispEdges">
      <path
        fill="currentColor"
        d="M7 1h5v2h-3v2H7v6h2v2h4v2H7v-2H5v-2H3V7h2V4h2V2h2V1Z"
      />
    </svg>
  )
}

function PixelSun() {
  return (
    <svg aria-hidden="true" viewBox="0 0 16 16" className="h-5 w-5" shapeRendering="crispEdges">
      <path
        fill="currentColor"
        d="M6 0h4v3H6V0ZM6 13h4v3H6v-3ZM0 6h3v4H0V6Zm13 0h3v4h-3V6ZM4 4h2v2H4V4Zm6 0h2v2h-2V4ZM4 10h2v2H4v-2Zm6 0h2v2h-2v-2ZM5 5h6v6H5V5Z"
      />
    </svg>
  )
}

function PixelUser() {
  return (
    <svg aria-hidden="true" viewBox="0 0 16 16" className="size-5 shrink-0" fill="currentColor" shapeRendering="crispEdges">
      <path d="M6 2h4v1h1v4h-1v1H6V7H5V3h1V2Z" />
      <path d="M5 9h6v1h2v1h1v4H2v-4h1v-1h2V9Z" />
    </svg>
  )
}

const arcadeButtonBorder = 'border-2 border-[#65c5ff] hover:border-[#9be0ff] day:border-[#1e4973]'

function Navbar() {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const { user, logout } = useAuth()
  const [nightMode, setNightMode] = useState(() => localStorage.getItem('portfolio-theme') !== 'day')
  const [authOpen, setAuthOpen] = useState(false)
  const [userMenuOpen, setUserMenuOpen] = useState(false)
  const userMenuRef = useRef(null)

  useEffect(() => {
    document.documentElement.classList.toggle('night-mode', nightMode)
    document.documentElement.classList.toggle('day-mode', !nightMode)
    localStorage.setItem('portfolio-theme', nightMode ? 'night' : 'day')
  }, [nightMode])

  useEffect(() => {
    if (!userMenuOpen) return
    const handlePointerDown = (event) => {
      if (!userMenuRef.current?.contains(event.target)) setUserMenuOpen(false)
    }
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') setUserMenuOpen(false)
    }
    document.addEventListener('click', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('click', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [userMenuOpen])

  return (
    <header className="theme-navbar relative z-10 block w-full min-w-0 bg-arcade-bar px-4 py-3 sm:px-10 md:py-5">
      <nav
        aria-label="Navegación principal"
        className="flex w-full min-w-0 flex-wrap items-center justify-between gap-y-3 lg:grid lg:grid-cols-[1fr_auto_1fr]"
      >
        <button type="button" onClick={() => navigate('/')} className="flex cursor-pointer items-center gap-2 text-left md:gap-4 lg:justify-self-start" aria-label="Portfolio.exe, inicio">
          <svg aria-hidden="true" viewBox="0 0 20 16" className="theme-navbar-mark h-6 w-[30px] shrink-0 text-[#53bfff]" fill="currentColor" shapeRendering="crispEdges">
            <path fillRule="evenodd" d="M0 0h20v16H0z M2 4v10h16V4z" />
            <path d="M7 5h2v1h2v1h2v1h2v2h-2v1h-2v1H9v1H7z" />
          </svg>
          <span className="theme-navbar-logo font-mono text-sm font-bold tracking-wide text-[#e8efff]">
            portfolio.exe
          </span>
        </button>

        <div id="navbar-links" className="order-last grid w-full min-w-0 grid-cols-4 gap-1 pt-2 font-mono text-[9px] sm:text-[10px] md:order-none md:ml-auto md:mr-7 md:flex md:w-auto md:justify-center md:gap-1.5 md:pt-0 md:text-[11px] lg:mx-0">
          {routes.map(({ path }) => (
            <button key={path} type="button" onClick={() => navigate(path)} aria-current={pathname === path ? 'page' : undefined} className={`min-h-10 min-w-0 cursor-pointer whitespace-nowrap border px-0.5 py-2 text-center text-[10px] leading-4 hover:bg-[#0b2a4d] sm:px-2 sm:text-[11px] md:min-h-0 md:flex-none md:px-3 md:text-[11px] ${pathname === path ? 'border-[#65c5ff] bg-[#0b2a4d] text-[#9be0ff]' : 'border-[#287ec0] text-[#65c5ff]'}`}>
              {path === '/' ? '/home' : path}
            </button>
          ))}
        </div>
          <div className="flex items-center gap-2 font-mono text-[11px] sm:gap-3 lg:justify-self-end">
            <button
              type="button"
              role="switch"
              aria-checked={!nightMode}
              aria-label={nightMode ? 'Activar modo diurno' : 'Activar modo nocturno'}
              onClick={() => setNightMode((enabled) => !enabled)}
              className={`flex h-9 w-[76px] cursor-pointer items-center justify-between p-1 shadow-[3px_3px_0_#020611] transition-[background-color,border-color,color,transform,box-shadow] duration-150 hover:translate-x-[-1px] hover:translate-y-[-1px] hover:shadow-[4px_4px_0_#020611] active:translate-x-[2px] active:translate-y-[2px] active:shadow-[1px_1px_0_#020611] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#53bfff] ${arcadeButtonBorder} ${nightMode ? 'bg-[#07152e] text-[#78cfff] hover:bg-[#0b2a4d] hover:text-[#9be0ff]' : 'bg-[#fff2c6] text-[#8a5a00] hover:bg-[#ffe8a3] hover:text-[#6b4300]'}`}
            >
              <span
                className={`flex h-6 w-7 items-center justify-center transition-colors ${
                  nightMode
                    ? 'border border-[#3d82bd] bg-[#0b2a4d] text-[#9be0ff]'
                    : 'text-[#61758d]'
                }`}
              >
                <PixelMoon />
              </span>
              <span
                className={`flex h-6 w-7 items-center justify-center transition-colors ${
                  nightMode
                    ? 'text-[#61758d]'
                    : 'border border-[#d9a83f] bg-[#67430e] text-[#ffe07a]'
                }`}
              >
                <PixelSun />
              </span>
            </button>
            <div className="relative" ref={userMenuRef}>
              <button
                type="button"
                aria-haspopup={user ? 'menu' : 'dialog'}
                aria-expanded={user ? userMenuOpen : undefined}
                aria-label={user ? `Cuenta de ${user.display_name || user.provider}` : 'Iniciar sesión'}
                title={user ? 'Mi cuenta' : 'Iniciar sesión'}
                onClick={() => (user ? setUserMenuOpen((open) => !open) : setAuthOpen(true))}
                className={`flex h-9 min-w-9 cursor-pointer items-center justify-center gap-1.5 bg-[#07152e] px-2 font-arcade text-[8px] text-[#9be0ff] shadow-[3px_3px_0_#020611] transition-colors hover:bg-[#0b2a4d] active:translate-x-[2px] active:translate-y-[2px] active:shadow-[1px_1px_0_#020611] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#53bfff] day:bg-[#f8fbff] day:text-[#123a5a] day:shadow-[3px_3px_0_#70c8ff] day:hover:bg-[#dbeafe] sm:px-3 sm:text-[9px] ${arcadeButtonBorder}`}
              >
                {user?.avatar_url ? (
                  <img src={user.avatar_url} alt="" className="size-5 shrink-0 border border-current object-cover" />
                ) : (
                  <PixelUser />
                )}
                {user && <span aria-hidden="true" className="size-2 shrink-0 bg-green-400" />}
                <span className={`hidden min-[360px]:inline ${user ? 'max-w-24 truncate' : ''}`}>
                  {user ? (user.display_name || 'MI CUENTA') : 'ENTRAR'}
                </span>
                {user && (
                  <svg aria-hidden="true" viewBox="0 0 8 5" className={`size-2 shrink-0 transition-transform ${userMenuOpen ? 'rotate-180' : ''}`} fill="currentColor">
                    <path d="M0 0h8L4 5 0 0Z" />
                  </svg>
                )}
              </button>
              {user && userMenuOpen && (
                <div
                  role="menu"
                  aria-label="Menú de usuario"
                  className="absolute right-0 top-full z-50 mt-2 min-w-[12rem] border-2 border-[#65c5ff] bg-[#07152e] p-1 shadow-[4px_4px_0_#020611] day:border-[#1e4973] day:bg-[#f8fbff] day:shadow-[4px_4px_0_#70c8ff]"
                >
                  <div className="border-b border-[#287ec0] px-3 py-2 day:border-[#a8bfd5]">
                    <p className="truncate font-arcade text-[8px] text-[#9be0ff] day:text-[#123a5a]">{user.display_name || 'MI CUENTA'}</p>
                    <p className="mt-1 font-mono text-[10px] uppercase text-cyan-300 day:text-sky-800">{user.provider}</p>
                  </div>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={async () => {
                      setUserMenuOpen(false)
                      await logout()
                    }}
                    className="mt-1 flex w-full cursor-pointer items-center gap-2 border border-transparent px-3 py-2 text-left font-mono text-[10px] font-bold text-[#ff9b9b] transition-colors hover:border-red-500/70 hover:bg-red-950/50 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-red-400 day:text-red-800 day:hover:bg-red-100"
                  >
                    <span aria-hidden="true" className="text-xs leading-none">×</span>
                    CERRAR SESIÓN
                  </button>
                </div>
              )}
            </div>
          </div>
      </nav>
      <AuthModal open={authOpen} onClose={() => setAuthOpen(false)} />
    </header>
  )
}

export default Navbar
