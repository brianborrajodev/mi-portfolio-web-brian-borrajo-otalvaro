import { describe, expect, it } from '@jest/globals'
import { StoreApp } from './StoreApp.js'

describe('StoreApp', () => {
  it('rejects invalid devices, prices and logo scales', () => {
    const app = { id: 'example', name: 'Ejemplo', type: 'Videojuego', devices: ['pc'] }
    expect(() => new StoreApp({ ...app, devices: ['web'] })).toThrow()
    expect(() => new StoreApp({ ...app, price: -1 })).toThrow()
    expect(() => new StoreApp({ ...app, logoScale: 0 })).toThrow()
  })

  it('defaults to a free price and preserves a supplied price', () => {
    const app = { id: 'example', name: 'Ejemplo', type: 'Videojuego', devices: ['pc'] }

    expect(new StoreApp(app).price).toBe(0)
    expect(new StoreApp({ ...app, price: 19.99 }).price).toBe(19.99)
  })

  it('returns a download for each compatible device', () => {
    const app = new StoreApp({
      id: 'example', name: 'Ejemplo', type: 'Videojuego', devices: ['pc', 'mobile'],
      downloadLinks: { pc: 'https://example.com/app' },
    })

    expect(app.getDownloadOptions()).toEqual([
      { device: 'pc', url: 'https://example.com/app' },
      { device: 'mobile', url: null },
    ])
  })
})
