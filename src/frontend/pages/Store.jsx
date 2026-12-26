import { useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { storeApps } from '../data/storeApps.js'
import { filterStoreApps } from '../utils/storeUtils.js'

const deviceLabels = { pc: 'PC', mobile: 'Móvil' }
const maxPrice = 60
const euroFormat = new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR', maximumFractionDigits: 2 })
const priceFormat = new Intl.NumberFormat('es-ES', { maximumFractionDigits: 2 })

function StoreCard({ app, isOpen, onOpen, onClose }) {
  const dialog = useRef(null)
  useEffect(() => {
    const element = dialog.current
    if (isOpen && !element.open) element.showModal()
    if (!isOpen && element.open) element.close()
  }, [isOpen])

  return (
    <>
    <article className="theme-contact-card relative grid w-full cursor-pointer grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-2 border border-[#273a58] bg-[#080f20] p-3 text-slate-100 transition-transform duration-200 hover:scale-[1.02] focus-within:scale-[1.02] motion-reduce:transform-none sm:gap-3 sm:p-5 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1.5fr)_minmax(0,0.8fr)_minmax(0,1.1fr)] lg:items-stretch lg:gap-4 lg:p-4">
      <button type="button" aria-label={`Abrir ficha de ${app.name}`} aria-haspopup="dialog" onClick={onOpen} className="absolute inset-0 z-10 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300" />
      <div className="flex min-w-0 items-center gap-2 text-left sm:gap-4 lg:justify-start lg:gap-3">
        <div className="size-9 shrink-0 overflow-hidden rounded-full border-2 border-sky-400 ring-1 ring-sky-700 ring-offset-2 ring-offset-[#080f20] day:border-green-800 day:ring-green-800 day:ring-offset-[#dff5e3] sm:size-12 lg:size-12">
          {app.logo ? (
            <img src={app.logoThumbnail ?? app.logo} alt="" width="192" height="192" style={app.logoThumbnail ? undefined : { transform: `scale(${app.logoScale})` }} className="block h-full w-full object-cover" />
          ) : (
            <span aria-hidden="true" className="flex size-20 shrink-0 items-center justify-center border border-sky-700 bg-[#07152e] font-arcade text-2xl text-cyan-300 lg:size-12">{app.name.charAt(0)}</span>
          )}
        </div>
        <div className="min-w-0">
          <div className="bg-[#172d4d] text-center day:bg-[#cfead4]">
            <h3 className="font-mono text-xs uppercase tracking-wider text-sky-300 day:text-sky-800">{app.type}</h3>
          </div>
          <div className="mt-2 bg-[#172d4d] day:bg-[#cfead4] day:text-center">
            <h2 className="break-words font-arcade text-sm leading-relaxed lg:text-xs day:text-slate-900 day:[-webkit-text-stroke:0]!">{app.name}</h2>
          </div>
          <div className="mt-2 bg-[#172d4d] text-center day:bg-[#cfead4]">
            <p className="font-mono text-sm text-sky-300 day:text-sky-800"><span className="text-white day:text-red-600">$</span>{' '}{app.price === 0 ? 'Gratis' : priceFormat.format(app.price)}</p>
          </div>
        </div>
      </div>
      <div className="hidden min-w-0 flex-col border-l border-[#273a58] pl-4 text-center lg:flex">
        <h3 className="font-mono text-xs uppercase tracking-wider text-sky-300 day:text-sky-800">Descripción</h3>
        <p className="my-auto text-xs leading-5 text-slate-300 day:text-slate-700 lg:text-sm">{app.description}</p>
      </div>
      <div className="flex min-w-0 flex-col border-l border-[#273a58] pl-2 text-center lg:pl-4">
        <h3 className="font-mono text-xs uppercase tracking-wider text-sky-300 day:text-sky-800">Dispositivos</h3>
        <ul className="mt-2 flex flex-wrap justify-center gap-1 lg:my-auto lg:gap-2">
          {app.devices.map((device) => (
            <li key={device} className="border border-sky-800 bg-[#07152e] px-1.5 py-0.5 font-mono text-xs text-sky-200 day:border-green-800 day:bg-[#cfead4] day:text-green-900 lg:px-3 lg:py-1">{deviceLabels[device]}</li>
          ))}
        </ul>
      </div>
      <div className="flex min-w-0 flex-col border-l border-[#273a58] pl-2 text-center lg:pl-4">
        <h3 className="font-mono text-xs uppercase tracking-wider text-sky-300 day:text-sky-800">Descargar</h3>
        <span aria-hidden="true" className="mx-auto mt-2 flex size-5 items-center justify-center border border-sky-400 bg-[#0b2a4d] text-cyan-100 day:border-green-800 day:bg-[#cfead4] lg:my-auto lg:size-10"><DownloadIcon className="text-cyan-100! day:text-green-900!" /></span>
      </div>
    </article>
    <dialog ref={dialog} onClose={(event) => {
      onClose()
      event.currentTarget.ownerDocument.activeElement?.blur()
    }} aria-labelledby={`store-${app.id}-title`} className="theme-dialog fixed inset-0 m-auto max-h-[90dvh] w-[min(92vw,32rem)] overflow-y-auto border border-sky-500 bg-[#081526] p-5 text-slate-100 backdrop:bg-black/80 sm:p-8">
      {app.logo && <img src={app.logo} alt="" aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center opacity-20" />}
      <div className="relative">
      <header className="mb-4 flex items-center justify-between gap-4">
        <div>
          <p className="font-mono text-xs uppercase text-cyan-300 day:text-sky-800">{app.type}</p>
          <h2 id={`store-${app.id}-title`} className="mt-3 font-arcade text-lg day:text-slate-900 day:[-webkit-text-stroke:0]!">{app.name}</h2>
        </div>
        <form method="dialog" className="shrink-0">
          <button className="cursor-pointer border border-red-500/80 bg-red-300/75 px-3 py-2 text-sm text-red-950 hover:bg-red-400/85">Cerrar ×</button>
        </form>
      </header>
      <p className="leading-7">{app.description}</p>
      <h3 className="mt-6 font-mono text-sm text-sky-300 day:text-sky-800 day:[-webkit-text-stroke:0]!">Opciones de descarga</h3>
      <div className="mt-3 flex flex-wrap gap-3">
          {app.getDownloadOptions().map(({ device, url }) => url ? (
            <a key={device} href={url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 border border-sky-400 bg-[#0b2a4d] px-3 py-1.5 font-mono text-xs text-cyan-100 hover:bg-[#174674] focus-visible:outline-2 focus-visible:outline-cyan-300">
              <DownloadIcon /> Descargar para {deviceLabels[device]}
            </a>
          ) : (
            <span key={device} className="border border-slate-600 px-3 py-1.5 font-mono text-xs text-slate-400 day:text-slate-600">{deviceLabels[device]} · Próximamente</span>
          ))}
      </div>
      </div>
    </dialog>
    </>
  )
}

function DownloadIcon({ className = '' }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className={`size-4 shrink-0 ${className}`} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5" />
    </svg>
  )
}

function FilterButton({ selected, onClick, children }) {
  return (
    <button type="button" aria-pressed={selected} data-active={selected} onClick={onClick} className={`theme-filter cursor-pointer border px-4 py-2 font-mono text-sm transition-colors hover:border-cyan-300 hover:bg-[#0b2a4d] hover:text-cyan-200 focus-visible:outline-2 focus-visible:outline-cyan-300 ${selected ? 'border-cyan-300 bg-[#0b2a4d] text-cyan-200' : 'border-[#273a58] bg-[#080f20] text-slate-300'}`}>
      {children}
    </button>
  )
}

export default function Store() {
  const [searchParams, setSearchParams] = useSearchParams()
  const selectedApp = searchParams.get('app')
  const [device, setDevice] = useState('all')
  const [type, setType] = useState('all')
  const [search, setSearch] = useState('')
  const [minPrice, setMinPrice] = useState(0)
  const [upperPrice, setUpperPrice] = useState(maxPrice)
  const types = [...new Set(storeApps.map((app) => app.type))].sort((a, b) => a.localeCompare(b, 'es'))
  const apps = filterStoreApps(storeApps, { device, type, search, minPrice, maxPrice: upperPrice })

  return (
    <main className="theme-page mx-auto w-full max-w-6xl px-3 py-12 sm:px-10">
      <header className="text-center">
        <h1 style={{ fontSize: 'clamp(0.7rem, 4.1vw, 2.25rem)' }} className="theme-project-title mx-auto text-center font-arcade tracking-[-0.15em] [-webkit-text-stroke:2px_black] [paint-order:stroke_fill] sm:whitespace-nowrap">
          <span aria-hidden="true" style={{ color: '#569cd6' }}>{'<h2> '}</span>
          <span style={{ color: '#ce9178' }}>Tienda<span className="hidden sm:inline"> de aplicaciones</span></span>
          <span aria-hidden="true" style={{ color: '#569cd6' }}>{' </h2>'}</span>
        </h1>
        <p style={{ fontSize: 'clamp(0.55rem, 3.2vw, 1.125rem)' }} className="theme-page-muted mt-5 text-center text-slate-300">Explora mis aplicaciones para PC y móvil y consulta sus descargas.</p>
      </header>
      <section aria-label="Catálogo de aplicaciones" className="mt-8">
        <div className="theme-catalog-filters mx-auto mb-8 w-full max-w-5xl border border-[#287ec0] bg-[#080f20] px-4 py-5 day:border-[#89a9c5] day:bg-[#f8fbff] sm:px-6">
          <h2 className="text-center font-arcade text-xs text-cyan-300 day:text-sky-800 sm:text-sm">FILTROS</h2>
          <hr className="my-5 border-0 border-t border-[#287ec0] day:border-[#89a9c5]" />
          <div className="mx-auto w-full max-w-md">
            <h3 className="mb-3 text-center font-mono text-sm text-sky-300 day:text-sky-800"><label htmlFor="store-search">Buscar aplicación</label></h3>
            <input
              id="store-search"
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Nombre, tipo o descripción"
              className="w-full border border-[#287ec0] bg-[#07152e] px-4 py-2 font-mono text-sm text-cyan-200 placeholder:text-slate-400 shadow-[3px_3px_0_#0b2a4d] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300 day:bg-[#f8fbff] day:text-sky-900 day:placeholder:text-slate-600"
            />
          </div>
          <hr className="my-5 border-0 border-t border-[#273a58]" />
          <div className="grid gap-5 md:grid-cols-3 md:gap-0">
            <div role="group" aria-labelledby="device-filter-title" className="min-w-0 md:flex md:flex-col md:px-5">
              <h3 id="device-filter-title" className="mb-3 text-center font-mono text-sm text-sky-300 day:text-sky-800">Dispositivos</h3>
              <div className="flex flex-wrap justify-center gap-2 md:my-auto">
                {[['all', 'Todos'], ['pc', 'PC'], ['mobile', 'Móvil']].map(([value, label]) => (
                  <FilterButton key={value} selected={device === value} onClick={() => setDevice(value)}>{label}</FilterButton>
                ))}
              </div>
            </div>
            <hr className="border-0 border-t border-[#287ec0]/60 day:border-[#89a9c5] md:hidden" />
            <div role="group" aria-labelledby="type-filter-title" className="min-w-0 md:flex md:flex-col md:border-l md:border-[#273a58] md:px-5">
              <h3 id="type-filter-title" className="mb-3 text-center font-mono text-sm text-sky-300 day:text-sky-800">Tipo de aplicación</h3>
              <div className="relative mx-auto w-full max-w-56 md:my-auto">
                <select
                  aria-label="Tipo de aplicación"
                  value={type}
                  onChange={(event) => setType(event.target.value)}
                  className="w-full cursor-pointer appearance-none border border-[#287ec0] bg-[#07152e] px-4 py-2 pr-10 font-mono text-sm text-cyan-200 shadow-[3px_3px_0_#0b2a4d] transition-colors hover:border-cyan-300 hover:bg-[#0b2a4d] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300 day:bg-[#f8fbff] day:text-sky-900 day:hover:border-sky-600 day:hover:bg-[#dbeafe]"
                >
                  <option value="all">Todos</option>
                  {types.map((value) => <option key={value} value={value}>{value}</option>)}
                </select>
                <svg aria-hidden="true" viewBox="0 0 12 8" className="pointer-events-none absolute top-1/2 right-3 h-2 w-3 -translate-y-1/2 fill-cyan-300 day:fill-sky-800" shapeRendering="crispEdges">
                  <path d="M0 0h3v2h2v2h2V2h2V0h3v3H9v2H7v2H5V5H3V3H0Z" />
                </svg>
              </div>
            </div>
            <hr className="border-0 border-t border-[#287ec0]/60 day:border-[#89a9c5] md:hidden" />
            <div role="group" aria-labelledby="price-filter-title" className="min-w-0 md:border-l md:border-[#273a58] md:px-5">
              <h3 id="price-filter-title" className="mb-3 text-center font-mono text-sm text-sky-300 day:text-sky-800">Precio</h3>
              <div className="mx-auto grid w-full max-w-md gap-3">
                <div className="grid gap-3 border border-[#287ec0] bg-[#07152e] p-3 day:border-[#89a9c5] day:bg-[#f8fbff] md:ml-[35px]">
                  <label className="flex flex-col gap-2 font-mono text-xs text-sky-200 day:text-sky-900 md:flex-row md:items-center">
                    Mínimo · {minPrice === 0 ? 'Gratis' : euroFormat.format(minPrice)}
                    <input type="range" min="0" max={maxPrice} step="1" value={minPrice} onChange={(event) => setMinPrice(Math.min(Number(event.target.value), upperPrice))} className="w-full min-w-0 cursor-pointer accent-[#53bfff] md:flex-1" />
                  </label>
                  <label className="flex flex-col gap-2 font-mono text-xs text-sky-200 day:text-sky-900 md:flex-row md:items-center">
                    Máximo · {upperPrice === 0 ? 'Gratis' : euroFormat.format(upperPrice)}
                    <input type="range" min="0" max={maxPrice} step="1" value={upperPrice} onChange={(event) => setUpperPrice(Math.max(Number(event.target.value), minPrice))} className="w-full min-w-0 cursor-pointer accent-[#53bfff] md:flex-1" />
                  </label>
                </div>
              </div>
            </div>
          </div>
        </div>
        {apps.length ? (
          <div className="mx-auto flex w-full max-w-5xl flex-col gap-4">
            {apps.map((app) => (
              <StoreCard
                key={app.id}
                app={app}
                isOpen={selectedApp === app.id}
                onOpen={() => setSearchParams((params) => {
                  const next = new URLSearchParams(params)
                  next.set('app', app.id)
                  return next
                })}
                onClose={() => {
                  if (selectedApp !== app.id) return
                  setSearchParams((params) => {
                    const next = new URLSearchParams(params)
                    next.delete('app')
                    return next
                  }, { replace: true })
                }}
              />
            ))}
          </div>
        ) : (
          <p role="status" className="theme-page-muted text-center text-slate-300">No hay aplicaciones que coincidan con los filtros seleccionados.</p>
        )}
      </section>
    </main>
  )
}
