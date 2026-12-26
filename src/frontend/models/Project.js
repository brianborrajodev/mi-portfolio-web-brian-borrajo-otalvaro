export const projectPlatforms = ['web', 'desktop', 'mobile']

// Normaliza las fichas de proyectos al cargarlas desde el catálogo.
export class Project {
  constructor({ id, title, type, platforms, platform, languages = [], stack = [], image = null, alt = '', description = '', codePublic = null, codeUrl = null, deployUrl = null }) {
    const supported = platforms ?? (platform ? [platform] : [])
    if (!id || !title || !type || !supported.length || supported.some((item) => !projectPlatforms.includes(item))) {
      throw new Error(`Proyecto inválido: ${id ?? 'sin id'}`)
    }
    if (codePublic !== null && typeof codePublic !== 'boolean') {
      throw new Error(`Visibilidad de código inválida: ${id}`)
    }

    this.id = id
    this.title = title
    this.type = type
    this.platforms = [...new Set(supported)]
    this.languages = [...new Set(languages)]
    this.stack = [...stack]
    this.image = image
    this.alt = alt
    this.description = description
    this.codePublic = codePublic
    this.codeUrl = codeUrl
    this.deployUrl = deployUrl
  }

  get hasDownload() {
    return this.platforms.some((platform) => platform === 'desktop' || platform === 'mobile')
  }
}
