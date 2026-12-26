import { normalizeSearch } from './catalogUtils.js'

export function filterProjects(projects, platform = 'all', { language = 'all', code = 'all', search = '' } = {}) {
  const query = normalizeSearch(search)
  return projects.filter((project) => (
    (platform === 'all' || (project.platforms ?? [project.platform]).includes(platform)) &&
    (language === 'all' || project.languages?.includes(language)) &&
    (code === 'all' || (code === 'public' && project.codePublic === true) || (code === 'private' && project.codePublic === false)) &&
    (!query || normalizeSearch(`${project.title ?? ''} ${project.type ?? ''} ${project.description ?? ''}`).includes(query))
  ))
}

export function getProjectPreview(description, limit = 120) {
  if (description.length <= limit) {
    return { text: description, truncated: false }
  }

  const excerpt = description.slice(0, limit).replace(/\s+\S*$/, '')
  return { text: `${excerpt}…`, truncated: true }
}

export function getProjectCodeAction(project) {
  if (project.codePublic === true && project.codeUrl) {
    return { label: 'Ver código público', href: project.codeUrl }
  }

  if (project.codePublic === false) {
    return { label: 'Código privado', href: null }
  }

  return { label: 'Enlace pendiente', href: null }
}
