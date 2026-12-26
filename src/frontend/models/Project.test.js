import { describe, expect, it } from '@jest/globals'
import { Project } from './Project.js'

const base = { id: 'example', title: 'Ejemplo', type: 'Videojuego' }

describe('Project', () => {
  it('supports web, desktop, mobile and multiple platforms', () => {
    expect(new Project({ ...base, platforms: ['web'] }).hasDownload).toBe(false)
    expect(new Project({ ...base, platforms: ['desktop'] }).hasDownload).toBe(true)
    expect(new Project({ ...base, platforms: ['mobile'] }).hasDownload).toBe(true)
    expect(new Project({ ...base, platforms: ['web', 'desktop', 'mobile', 'web'] }).platforms).toEqual(['web', 'desktop', 'mobile'])
  })

  it('normalizes optional fields and legacy platforms', () => {
    const project = new Project({ ...base, platform: 'web' })
    expect(project.platforms).toEqual(['web'])
    expect(project.stack).toEqual([])
    expect(project.codePublic).toBeNull()
    expect(project.deployUrl).toBeNull()
  })

  it('rejects invalid platforms and code visibility', () => {
    expect(() => new Project({ ...base, platforms: ['unknown'] })).toThrow()
    expect(() => new Project({ ...base, platforms: ['web'], codePublic: 'yes' })).toThrow()
  })
})
