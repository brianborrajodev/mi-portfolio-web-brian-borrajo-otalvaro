import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { storeApps } from '../data/storeApps.js'
import { projects } from '../data/projects.js'
import { useAuth } from '../hooks/useAuth.js'
import AuthModal from '../components/AuthModal.jsx'
import RatingCooldownModal from '../components/RatingCooldownModal.jsx'
import { filterProjects, getProjectCodeAction, getProjectPreview } from '../utils/projectUtils.js'

const filters = [
  { id: 'all', label: 'Todas', icon: 'all' },
  { id: 'web', label: 'Web', icon: 'web' },
  { id: 'desktop', label: 'Escritorio', icon: 'desktop' },
  { id: 'mobile', label: 'Móvil', icon: 'mobile' },
]
const images = import.meta.glob('../assets/projects/proyecto-*.{jpeg,jpg,png,webp}', { eager: true, import: 'default' })

function apiUrl(path) {
  return `${import.meta.env?.VITE_API_URL}${path}`
}

function StarIcon({ className = '', size = 'size-5' }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className={`${size} shrink-0 ${className}`} fill="currentColor">
      <path d="m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.9-6.2-3.3-6.2 3.3L7 14.2 2 9.3l6.9-1L12 2Z" />
    </svg>
  )
}

function AverageStars({ value, size = 'size-6', gap = 'gap-0.5' }) {
  return (
    <span role="img" aria-label={`Media de ${value.toFixed(1)} sobre 5`} className={`flex items-center ${gap}`}>
      {[1, 2, 3, 4, 5].map((score) => {
        const fillPercent = Math.max(0, Math.min(1, value - score + 1)) * 100
        return (
          <span key={score} aria-hidden="true" className="relative inline-flex">
            <StarIcon size={size} className="text-slate-500" />
            {fillPercent > 0 && (
              <span className="absolute inset-y-0 left-0 overflow-hidden" style={{ width: `${fillPercent}%` }}>
                <StarIcon size={size} className="text-amber-300 day:text-amber-700" />
              </span>
            )}
          </span>
        )
      })}
    </span>
  )
}

function RatingButtons({ project, myRating, onRate, disabled = false, size = 'size-5', showValue = false }) {
  const [hoveredRating, setHoveredRating] = useState(0)
  const displayedRating = hoveredRating || myRating
  const isLarge = size === 'size-6'
  const isCompact = size === 'size-3'

  return (
    <div role="group" aria-label={`Tu valoración para ${project.title}`} className={`flex items-center ${isCompact ? 'gap-0' : isLarge ? 'gap-0.5' : 'gap-1'}`}>
      {[1, 2, 3, 4, 5].map((score) => (
          <button
          key={score}
          type="button"
          aria-label={`Valorar con ${score} de 5 estrellas`}
          aria-pressed={myRating === score}
          disabled={disabled}
          onMouseEnter={() => setHoveredRating(score)}
          onMouseLeave={() => setHoveredRating(0)}
          onFocus={() => setHoveredRating(score)}
          onBlur={() => setHoveredRating(0)}
          onClick={() => {
            setHoveredRating(score)
            onRate(project.id, score)
          }}
          className={`${isCompact || isLarge ? 'relative -top-px' : ''} cursor-pointer ${isLarge || isCompact ? 'p-0' : 'p-1'} transition-colors focus-visible:outline-2 focus-visible:outline-amber-300 disabled:cursor-wait disabled:opacity-50`}
        >
          <StarIcon size={size} className={displayedRating >= score ? 'text-amber-300 day:text-amber-700' : 'text-slate-500'} />
        </button>
      ))}
      {showValue && <span aria-live="polite" className="ml-1 min-w-8 font-mono text-xs text-sky-300 day:text-sky-800">{myRating}/5</span>}
    </div>
  )
}

function RatingSection({ project, rating, loading, user, saving, error, onRate, onRequestLogin }) {
  const average = rating?.average
  const count = rating?.count ?? 0
  const myRating = rating?.myRating ?? 0

  return (
    <section aria-labelledby={`${project.id}-rating-title`} className="theme-rating mt-6 border border-[#287ec0] bg-[#07152e] p-4 day:border-[#89a9c5] day:bg-[#cfead4]">
      <div className="flex flex-nowrap items-center gap-0.5 sm:gap-2">
        <span id={`${project.id}-rating-title`} role="heading" aria-level="3" className="shrink-0 whitespace-nowrap font-mono text-[9px] text-amber-300 day:text-yellow-800 sm:text-sm">Valoración media:</span>
        <div className="flex min-w-0 items-center gap-0.5 whitespace-nowrap">
          {!loading && <span className="relative -top-px inline-flex"><AverageStars value={average ?? 0} size="size-3 sm:size-6" gap="gap-0 sm:gap-0.5" /></span>}
          <span className="font-mono text-[8px] text-slate-300 day:text-slate-700 sm:text-xs">
            {loading ? 'Cargando…' : count ? <><span className="text-amber-300 day:text-amber-700">{average.toFixed(1)} / 5.0</span> <span aria-label={`${count} ${count === 1 ? 'valoración' : 'valoraciones'}`} title={`${count} ${count === 1 ? 'valoración' : 'valoraciones'}`}>(👤 {count} {count === 1 ? 'valoración' : 'valoraciones'})</span></> : 'Sin valoraciones'}
          </span>
        </div>
      </div>
      <hr className="my-3 border-0 border-t border-[#287ec0]/70 day:border-[#89a9c5]" />
      <div className="flex flex-wrap items-center gap-2">
        {user ? (
          <>
            <span className="font-mono text-sm text-sky-300 day:text-sky-800">Tu valoración:</span>
            <RatingButtons project={project} myRating={myRating} onRate={onRate} disabled={saving} size="size-6" showValue />
          </>
        ) : (
          <button type="button" onClick={onRequestLogin} className="block w-full cursor-pointer text-center font-mono text-[10px] text-slate-300 underline decoration-dotted underline-offset-4 hover:text-cyan-200 day:text-slate-700 day:hover:text-sky-800 sm:text-xs">¿Quieres valorar? Inicia sesión</button>
        )}
      </div>
      {user && saving && <p className="mt-2 font-mono text-xs text-slate-300 day:text-slate-700">Guardando tu valoración…</p>}
      {error && <p role="alert" className="mt-2 font-mono text-xs text-red-300 day:text-red-800">{error}</p>}
    </section>
  )
}

function CardRatingBar({ project, rating, loading, user, saving, error, onRate, onRequestLogin }) {
  const count = rating?.count ?? 0
  return (
    <div className="theme-rating -mt-px border border-[#273a58] bg-[#07152e] px-2 py-2 day:border-[#89a9c5] day:bg-[#cfead4] sm:px-4">
      <div className="grid grid-cols-2 items-center">
        <div className="flex min-w-0 items-center justify-center gap-1 whitespace-nowrap font-mono text-[8px] leading-none text-amber-300 day:text-amber-700 sm:text-[9px]">
          <span>Media:</span>
          <span className="relative -top-px inline-flex items-center"><AverageStars value={loading || !count ? 0 : rating.average} size="size-3" gap="gap-0" /></span>
          <span className="text-slate-300 day:text-slate-700">
            {loading ? '…' : <>{count ? `${rating.average.toFixed(1)}/5` : '—/5'} <span aria-label={`${count} usuarios`} title={`${count} usuarios`}>👤</span>({count})</>}
          </span>
        </div>
        <div className="flex min-w-0 items-center justify-center gap-1 border-l border-[#287ec0] pl-1 day:border-[#89a9c5]">
          {user ? (
            <>
              <span className="whitespace-nowrap font-mono text-[8px] text-sky-300 day:text-sky-800 sm:text-[9px]">Tu valoración:</span>
              <RatingButtons project={project} myRating={rating?.myRating ?? 0} onRate={onRate} disabled={saving} size="size-3" />
            </>
          ) : (
            <button type="button" onClick={onRequestLogin} className="whitespace-nowrap cursor-pointer font-mono text-[6px] text-slate-400 underline decoration-dotted underline-offset-2 hover:text-cyan-200 day:text-slate-700 day:hover:text-sky-800 sm:text-[8px]">¿Quieres valorar? Inicia sesión</button>
          )}
        </div>
      </div>
      {error && <p role="alert" className="mt-2 font-mono text-xs text-red-300 day:text-red-800">{error}</p>}
      {saving && <p className="mt-2 font-mono text-xs text-sky-300 day:text-sky-800">Guardando tu valoración…</p>}
    </div>
  )
}

function WebIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="size-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.6">
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18M12 3a15 15 0 0 1 0 18M12 3a15 15 0 0 0 0 18M5 6.5h14M5 17.5h14" />
    </svg>
  )
}

function DownloadIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="size-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5" />
    </svg>
  )
}

function FilterIcon({ type }) {
  const shared = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.5, strokeLinejoin: 'round', strokeLinecap: 'round' }

  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5 shrink-0" {...shared}>
      {type === 'all' && <><rect x="3" y="3" width="7" height="7" /><rect x="14" y="3" width="7" height="7" /><rect x="3" y="14" width="7" height="7" /><rect x="14" y="14" width="7" height="7" /></>}
      {type === 'web' && <><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3a15 15 0 0 1 0 18M12 3a15 15 0 0 0 0 18M5 6.5h14M5 17.5h14" /></>}
      {type === 'desktop' && <><rect x="3" y="3" width="18" height="14" /><path d="M8 21h8m-4-4v4M6 7h12" /></>}
      {type === 'mobile' && <><rect x="6" y="2" width="12" height="20" rx="1.5" /><path d="M10 5h4m-3 14h2" /></>}
    </svg>
  )
}

function FilterSelect({ id, label, value, onChange, options }) {
  return (
    <div className="min-w-0 md:flex md:flex-col md:border-l md:border-[#273a58] md:px-5">
      <h3 className="mb-3 text-center font-mono text-sm text-sky-300 day:text-sky-800"><label htmlFor={id}>{label}</label></h3>
      <div className="relative mx-auto w-full max-w-56 md:my-auto">
        <select id={id} value={value} onChange={(event) => onChange(event.target.value)} className="w-full cursor-pointer appearance-none border border-[#287ec0] bg-[#07152e] px-4 py-2 pr-10 font-mono text-sm text-cyan-200 shadow-[3px_3px_0_#0b2a4d] transition-colors hover:border-cyan-300 hover:bg-[#0b2a4d] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300 day:bg-[#f8fbff] day:text-sky-900 day:hover:border-sky-600 day:hover:bg-[#dbeafe]">
          <option value="all">Todos</option>
          {options.map(([optionValue, text]) => <option key={optionValue} value={optionValue}>{text}</option>)}
        </select>
        <svg aria-hidden="true" viewBox="0 0 12 8" className="pointer-events-none absolute top-1/2 right-3 h-2 w-3 -translate-y-1/2 fill-cyan-300 day:fill-sky-800" shapeRendering="crispEdges">
          <path d="M0 0h3v2h2v2h2V2h2V0h3v3H9v2H7v2H5V5H3V3H0Z" />
        </svg>
      </div>
    </div>
  )
}

function ProjectCard({ project, rating, ratingsLoading, user, savingRating, ratingError, onRate, onRequestLogin }) {
  const dialog = useRef(null)
  const image = images[`../assets/projects/${project.image}`]
  const { text: preview, truncated } = getProjectPreview(project.description)
  const codeAction = getProjectCodeAction(project)
  const hasDownload = project.hasDownload
  const storeApp = storeApps.find((app) => app.id === project.id)
  return (
    <article className="flex h-full min-w-0 flex-col">
      <button type="button" aria-haspopup="dialog" aria-label={`Ver ficha de ${project.title}`} onClick={() => dialog.current.showModal()} className="theme-card group flex w-full flex-1 cursor-pointer flex-col items-stretch border border-[#273a58] bg-[#080f20] text-left transition-colors hover:border-[#287ec0] hover:bg-[#0b2a4d] focus-visible:outline-cyan-300">
        <span className="relative flex aspect-[25/12] w-full shrink-0 items-center justify-center overflow-hidden bg-[#07152e]">
          {image ? (
            <img src={image} alt={project.alt} className="absolute inset-0 block h-full w-full object-cover object-center" />
          ) : (
            <span className="font-mono text-sm text-slate-400">Imagen pendiente</span>
          )}
        </span>
        <span className="block p-5">
          <span className="theme-card-type font-mono text-xs uppercase text-cyan-300">{project.type}</span>
          <span className="my-3 flex flex-wrap items-center gap-3">
            <span className="font-arcade text-base">{project.title}</span>
            <span className="flex flex-wrap gap-1.5">
              {project.stack.map((tech) => (
                <span key={tech} className="theme-card-stack border border-sky-800/80 bg-[#07152e] px-2 py-1 font-mono text-[10px] text-sky-200">
                  {tech}
                </span>
              ))}
            </span>
          </span>
          <span className="theme-card-description block text-slate-300">{preview}</span>
          {truncated && <span className="theme-card-more mt-4 block font-mono text-sky-300">Ver más...</span>}
        </span>
      </button>
      <CardRatingBar
        project={project}
        rating={rating}
        loading={ratingsLoading}
        user={user}
        saving={savingRating === project.id}
        error={ratingError}
        onRate={onRate}
        onRequestLogin={onRequestLogin}
      />
      <dialog ref={dialog} aria-labelledby={`${project.id}-title`} className="theme-dialog fixed inset-0 m-auto max-h-[90dvh] w-[min(92vw,40rem)] overflow-y-auto border border-sky-500 bg-[#081526] p-5 text-slate-100 backdrop:bg-black/80 day:bg-[#dff5e3]! sm:p-8">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          {codeAction.href ? (
            <a href={codeAction.href} target="_blank" rel="noreferrer" className="theme-dialog-code-link border border-cyan-700 px-3 py-2 font-mono text-xs text-cyan-200 hover:bg-[#0b2a4d] day:border-sky-500 day:bg-[#b8e3ff] day:text-[#123a5a] day:hover:bg-[#d6efff]">
              <span aria-hidden="true" className="mr-2 font-bold">&lt;/&gt;</span>{codeAction.label}
            </a>
          ) : (
            <button type="button" disabled className="cursor-not-allowed border border-slate-700 px-3 py-2 font-mono text-xs text-slate-400 day:border-sky-500 day:bg-[#b8e3ff] day:text-[#123a5a]">
              <span aria-hidden="true" className="mr-2 font-bold">&lt;/&gt;</span>{codeAction.label}
            </button>
          )}
          <form method="dialog"><button className="cursor-pointer border border-red-500/80 bg-red-300/75 px-3 py-2 text-sm text-red-950 transition-colors hover:bg-red-400/85">Cerrar ×</button></form>
        </div>
        <p className="font-mono text-xs uppercase text-cyan-300 day:text-blue-900">{project.type}</p>
        <h2 id={`${project.id}-title`} className="my-4 font-arcade text-lg day:text-[#2563a6] day:[-webkit-text-stroke:0]!">{project.title}</h2>
        <div className="relative mb-4 flex aspect-[25/12] w-full items-center justify-center overflow-hidden bg-[#07152e]">
          {image ? (
            <img src={image} alt={project.alt} className="absolute inset-0 h-full w-full object-contain object-center" />
          ) : (
            <span className="font-mono text-sm text-slate-400">Imagen pendiente</span>
          )}
          <div className="absolute right-3 bottom-3 flex flex-col items-stretch gap-2">
            {hasDownload && (storeApp ? (
              <Link to={`/tienda?app=${encodeURIComponent(storeApp.id)}`} className="inline-flex items-center justify-start gap-2 border border-green-300/80 bg-green-700/90 px-3 py-2 text-left font-mono text-xs text-white shadow-lg hover:bg-green-600">
                <DownloadIcon />Descargar
              </Link>
            ) : (
              <button type="button" disabled title="Enlace de descarga pendiente" className="inline-flex cursor-not-allowed items-center justify-start gap-2 border border-green-300/80 bg-green-800/90 px-3 py-2 text-left font-mono text-xs text-white shadow-lg">
                <DownloadIcon />Descargar
              </button>
            ))}
            {project.deployUrl ? (
              <a href={project.deployUrl} target="_blank" rel="noreferrer" className="theme-deploy-button inline-flex items-center justify-start gap-2 border border-sky-300/80 bg-[#287ec0]/75 px-3 py-2 text-left font-mono text-xs text-white shadow-lg backdrop-blur-sm transition-colors hover:bg-[#287ec0]/90">
                <WebIcon />Ir a deploy
              </a>
            ) : !hasDownload && (
              <button type="button" disabled title="Enlace de deploy pendiente" className="theme-deploy-button inline-flex cursor-not-allowed items-center justify-start gap-2 border border-sky-300/80 bg-[#287ec0]/75 px-3 py-2 text-left font-mono text-xs text-white shadow-lg opacity-90 backdrop-blur-sm">
                <WebIcon />Ir a deploy
              </button>
            )}
          </div>
        </div>
        <section aria-labelledby={`${project.id}-description`}>
          <h3 id={`${project.id}-description`} className="mb-2 font-mono text-sm text-[#569cd6]">Descripción</h3>
          <p className="leading-7">{project.description}</p>
        </section>
        {project.stack.length > 0 && (
          <section aria-labelledby={`${project.id}-stack`} className="theme-dialog-stack-section mt-6 border border-[#3c4654] bg-[#1e1e1e] p-4">
            <h3 id={`${project.id}-stack`} className="mb-3 font-mono text-sm text-[#ce9178]">
              <span className="text-[#569cd6]">const</span> tecnologías =
            </h3>
            <ul className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {project.stack.map((tech) => (
                <li key={tech} className="theme-dialog-stack-item flex min-h-12 items-center justify-center break-words border border-[#3c4654] bg-[#252526] px-2 py-2 text-center font-mono text-xs text-[#9cdcfe]">
                  {tech}
                </li>
              ))}
            </ul>
          </section>
        )}
        <RatingSection
          project={project}
          rating={rating}
          loading={ratingsLoading}
          user={user}
          saving={savingRating === project.id}
          error={ratingError}
          onRate={onRate}
          onRequestLogin={onRequestLogin}
        />
      </dialog>
    </article>
  )
}

export default function Projects() {
  const [activeFilter, setActiveFilter] = useState('all')
  const [language, setLanguage] = useState('all')
  const [code, setCode] = useState('all')
  const [search, setSearch] = useState('')
  const [projectRatings, setProjectRatings] = useState({})
  const [ratingsLoading, setRatingsLoading] = useState(true)
  const [savingRating, setSavingRating] = useState('')
  const [ratingError, setRatingError] = useState('')
  const [authOpen, setAuthOpen] = useState(false)
  const [cooldown, setCooldown] = useState(null)
  const { user } = useAuth()
  const languages = [...new Set(projects.flatMap((project) => project.languages ?? []))].sort((a, b) => a.localeCompare(b, 'es'))
  const visibleProjects = filterProjects(projects, activeFilter, { language, code, search })
  const hasVisibleProjects = visibleProjects.length > 0

  useEffect(() => {
    let active = true
    fetch(apiUrl('/api/projects/ratings'), { credentials: 'include' })
      .then((response) => {
        if (!response.ok) throw new Error('ratings_unavailable')
        return response.json()
      })
      .then((data) => {
        if (active) {
          setProjectRatings(data.ratings ?? {})
          setRatingError('')
        }
      })
      .catch(() => {
        if (active) setRatingError('No se pudieron cargar las valoraciones.')
      })
      .finally(() => {
        if (active) setRatingsLoading(false)
      })
    return () => {
      active = false
    }
  }, [user?.id])

  const handleRate = async (projectKey, score) => {
    setSavingRating(projectKey)
    setRatingError('')
    try {
      const response = await fetch(apiUrl(`/api/projects/${encodeURIComponent(projectKey)}/rating`), {
        method: 'PUT',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rating: score }),
      })
      if (!response.ok) {
        if (response.status === 429) {
          const body = await response.json().catch(() => ({}))
          const retryAfter = Math.max(1, Number(body.retry_after) || 60)
          setCooldown({
            projectTitle: projects.find((item) => item.id === projectKey)?.title ?? projectKey,
            endsAt: Date.now() + retryAfter * 1000,
          })
          return
        }
        throw new Error(response.status === 401 ? 'login_required' : 'rating_failed')
      }
      const data = await response.json()
      setProjectRatings((current) => ({
        ...current,
        [projectKey]: { average: data.average, count: data.count, myRating: data.rating },
      }))
    } catch (error) {
      setRatingError(error.message === 'login_required'
        ? 'Tu sesión ha caducado. Inicia sesión para valorar.'
        : 'No se pudo guardar la valoración. Inténtalo de nuevo.')
    } finally {
      setSavingRating('')
    }
  }

  return (
    <main className="theme-page mx-auto w-full max-w-6xl px-3 py-12 sm:px-10">
      <h1 style={{ fontSize: 'clamp(0.7rem, 4.1vw, 2.25rem)', whiteSpace: 'nowrap' }} className="theme-project-title mx-auto text-center font-arcade tracking-[-0.15em] [-webkit-text-stroke:2px_black] [paint-order:stroke_fill]">
        <span aria-hidden="true" style={{ color: '#569cd6' }}>{'<h2> '}</span>
        <span style={{ color: '#ce9178' }}>Mis proyectos</span>
        <span aria-hidden="true" style={{ color: '#569cd6' }}>{' </h2>'}</span>
      </h1>
      <p style={{ fontSize: 'clamp(0.55rem, 3.2vw, 1.125rem)' }} className="theme-page-muted mt-5 text-center text-slate-300">Húsmea entre los proyectos que he participado.</p>
      <section aria-label="Filtros de proyectos" className="theme-catalog-filters mx-auto mt-7 w-full max-w-5xl border border-[#287ec0] bg-[#080f20] px-4 py-5 day:border-[#89a9c5] day:bg-[#f8fbff] sm:px-6">
        <h2 className="text-center font-arcade text-xs text-cyan-300 day:text-sky-800 sm:text-sm">FILTROS</h2>
        <hr className="my-5 border-0 border-t border-[#287ec0] day:border-[#89a9c5]" />
        <div className="mx-auto w-full max-w-md">
          <h3 className="mb-3 text-center font-mono text-sm text-sky-300 day:text-sky-800"><label htmlFor="project-search">Buscar proyecto</label></h3>
          <input id="project-search" type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Nombre, tipo o descripción" className="w-full border border-[#287ec0] bg-[#07152e] px-4 py-2 font-mono text-sm text-cyan-200 placeholder:text-slate-400 shadow-[3px_3px_0_#0b2a4d] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300 day:bg-[#f8fbff] day:text-sky-900 day:placeholder:text-slate-600" />
        </div>
        <hr className="my-5 border-0 border-t border-[#273a58]" />
        <div className="grid gap-5 md:grid-cols-3 md:gap-0">
          <div role="group" aria-label="Plataforma" className="min-w-0 md:flex md:flex-col md:px-5">
            <h3 className="mb-3 text-center font-mono text-sm text-sky-300 day:text-sky-800">Plataforma</h3>
            <div className="flex flex-wrap justify-center gap-2 md:my-auto">
          {filters.map((filter) => (
            <button
              key={filter.id}
              type="button"
              aria-pressed={activeFilter === filter.id}
              onClick={() => setActiveFilter(filter.id)}
              data-active={activeFilter === filter.id}
              className={`theme-filter inline-flex h-10 w-32 cursor-pointer items-center justify-start gap-2 border px-3 text-left font-mono text-xs transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300 ${
                activeFilter === filter.id
                  ? 'border-cyan-300 bg-[#0b2a4d] text-cyan-200'
                  : 'border-[#273a58] bg-[#080f20] text-slate-300 hover:border-[#287ec0] hover:bg-[#0b2a4d]'
              }`}
            >
              <FilterIcon type={filter.icon} />
              <span>{filter.label}</span>
            </button>
              ))}
            </div>
          </div>
          <hr className="border-0 border-t border-[#287ec0]/60 day:border-[#89a9c5] md:hidden" />
          <FilterSelect id="project-language" label="Lenguaje de programación" value={language} onChange={setLanguage} options={languages.map((value) => [value, value])} />
          <hr className="border-0 border-t border-[#287ec0]/60 day:border-[#89a9c5] md:hidden" />
          <FilterSelect id="project-code" label="Código" value={code} onChange={setCode} options={[[ 'public', 'Public code' ], [ 'private', 'Private code' ]]} />
        </div>
      </section>
      <div className="relative mt-8">
        <div className="grid gap-6 md:grid-cols-2">
          {visibleProjects.map((project) => (
            <ProjectCard
              key={project.id}
              project={project}
              rating={projectRatings[project.id]}
              ratingsLoading={ratingsLoading}
              user={user}
              savingRating={savingRating}
              ratingError={ratingError}
              onRate={handleRate}
              onRequestLogin={() => setAuthOpen(true)}
            />
          ))}
        </div>
        {!hasVisibleProjects && (
          <div role="status" className="theme-empty-state border border-[#273a58] bg-[#080f20] p-5 text-center text-slate-300">
            No hay proyectos que coincidan con los filtros seleccionados.
          </div>
        )}
      </div>
      <AuthModal open={authOpen} onClose={() => setAuthOpen(false)} />
      <RatingCooldownModal cooldown={cooldown} onClose={() => setCooldown(null)} />
    </main>
  )
}
