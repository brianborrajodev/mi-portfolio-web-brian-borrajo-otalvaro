function Footer() {
  return (
    <footer className="theme-footer relative z-10 block w-full bg-arcade-bar px-3 pb-5 pt-4 sm:px-10">
      <div className="theme-footer-content flex w-full flex-col gap-2 border-t border-[#26344e] pt-5 font-mono text-sm tracking-wide text-[#aeb8ca] md:flex-row md:items-center md:justify-between md:text-base">
        <p className="uppercase">Hecho con lógica y curiosidad.</p>
        <p className="whitespace-nowrap text-[clamp(0.45rem,2.45vw,0.875rem)] sm:text-sm md:text-base">© 2026 Brian Borrajo Otalvaro. Todos los derechos reservados.</p>
      </div>
    </footer>
  )
}

export default Footer
