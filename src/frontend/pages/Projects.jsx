import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { storeApps } from '../data/storeApps.js'
import { projects } from '../data/projects.js'
import { filterProjects, getProjectCodeAction, getProjectPreview } from '../utils/projectUtils.js'

const filters = [
  { id: 'all', label: 'Todas', icon: 'all' },
  { id: 'web', label: 'Web', icon: 'web' },
  { id: 'desktop', label: 'Escritorio', icon: 'desktop' },
  { id: 'mobile', label: 'Móvil', icon: 'mobile' },
]
const images = import.meta.glob('../assets/proyecto-*.{jpeg,jpg,png,webp}', { eager: true, import: 'default' })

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

function ProjectCard({ project }) {
  const dialog = useRef(null)
  const image = images[`../assets/${project.image}`]
  const { text: preview, truncated } = getProjectPreview(project.description)
  const codeAction = getProjectCodeAction(project)
  const hasDownload = project.hasDownload
  const storeApp = storeApps.find((app) => app.id === project.id)
  return (
    <article>
      <button type="button" aria-haspopup="dialog" aria-label={`Ver ficha de ${project.title}`} onClick={() => dialog.current.showModal()} className="theme-card group flex h-full w-full cursor-pointer flex-col items-stretch border border-[#273a58] bg-[#080f20] text-left transition-colors hover:border-[#287ec0] hover:bg-[#0b2a4d] focus-visible:outline-cyan-300">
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
      </dialog>
    </article>
  )
}

export default function Projects() {
  const [activeFilter, setActiveFilter] = useState('all')
  const [language, setLanguage] = useState('all')
  const [code, setCode] = useState('all')
  const [search, setSearch] = useState('')
  const languages = [...new Set(projects.flatMap((project) => project.languages ?? []))].sort((a, b) => a.localeCompare(b, 'es'))
  const visibleProjects = filterProjects(projects, activeFilter, { language, code, search })
  const hasVisibleProjects = visibleProjects.length > 0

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
            />
          ))}
        </div>
        {!hasVisibleProjects && (
          <div role="status" className="theme-empty-state border border-[#273a58] bg-[#080f20] p-5 text-center text-slate-300">
            No hay proyectos que coincidan con los filtros seleccionados.
          </div>
        )}
      </div>
    </main>
  )
}
