import { useEffect, useRef, useState } from 'react'

function formatRemaining(seconds) {
  const minutes = Math.floor(seconds / 60)
  const rest = seconds % 60
  return minutes > 0 ? `${minutes} min ${rest} s` : `${rest} s`
}

export default function RatingCooldownModal({ cooldown, onClose }) {
  const dialogRef = useRef(null)
  const [secondsLeft, setSecondsLeft] = useState(0)

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (cooldown && !dialog.open) dialog.showModal()
    if (!cooldown && dialog.open) dialog.close()
  }, [cooldown])

  useEffect(() => {
    if (!cooldown) return undefined
    const update = () => setSecondsLeft(Math.max(0, Math.ceil((cooldown.endsAt - Date.now()) / 1000)))
    update()
    const timer = setInterval(update, 1000)
    return () => clearInterval(timer)
  }, [cooldown])

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="rating-cooldown-title"
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      onClick={(event) => {
        if (event.target === dialogRef.current) onClose()
      }}
      className="theme-dialog fixed inset-0 m-auto max-h-[90dvh] w-[min(92vw,27rem)] overflow-y-auto border-2 border-[#53bfff] bg-[#07152e] p-5 text-[#e8efff] shadow-[8px_8px_0_#020611] backdrop:bg-black/80 day:border-[#1e4973] day:bg-[#f8fbff] day:text-[#12243b] day:shadow-[8px_8px_0_#70c8ff] sm:p-7"
    >
      <div className="grid grid-cols-[2rem_1fr_2rem] items-start gap-3">
        <span aria-hidden="true" />
        <h2 id="rating-cooldown-title" className="text-center font-arcade text-[clamp(0.6rem,2.5vw,0.95rem)] leading-6 text-[#9be0ff] day:text-[#123a5a] day:[-webkit-text-stroke:0]!">
          ESPERA ANTES DE VALORAR
        </h2>
        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar aviso de espera"
          className="cursor-pointer justify-self-end border border-red-500/80 bg-red-300/75 px-2.5 py-1.5 font-mono text-xs text-red-950 transition-colors hover:bg-red-400/85 day:border-red-700 day:bg-red-100 day:text-red-950! day:hover:bg-red-200"
        >
          ×
        </button>
      </div>

      <p role="alert" className="mt-4 text-center font-mono text-xs leading-6 text-slate-300 day:text-slate-700">
        {secondsLeft > 0 ? (
          <>
            Has valorado «{cooldown.projectTitle}» hace poco. Podrás volver a valorarlo en{' '}
            <strong className="text-amber-300 day:text-amber-800">{formatRemaining(secondsLeft)}</strong>.
          </>
        ) : (
          <>Ya puedes volver a valorar «{cooldown.projectTitle}».</>
        )}
      </p>

      <div className="mt-5 flex justify-center">
        <button
          type="button"
          onClick={onClose}
          className="cursor-pointer border border-cyan-700 px-4 py-2 font-mono text-xs text-cyan-200 transition-colors hover:bg-[#0b2a4d] day:border-sky-500 day:bg-[#b8e3ff] day:text-[#123a5a] day:hover:bg-[#d6efff]"
        >
          Entendido
        </button>
      </div>
    </dialog>
  )
}
