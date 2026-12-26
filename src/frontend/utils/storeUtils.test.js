import { describe, expect, it } from '@jest/globals'
import { StoreApp } from '../models/StoreApp.js'
import { filterStoreApps } from './storeUtils.js'

const apps = [
  new StoreApp({ id: 'game', name: 'Manazia', type: 'Videojuego', devices: ['pc', 'mobile'], description: 'Cartas mágicas' }),
  new StoreApp({ id: 'bank', name: 'Banco', type: 'Banca', devices: ['mobile'], price: 19.99 }),
]

describe('filterStoreApps', () => {
  it('combines device, type, search and inclusive price limits', () => {
    expect(filterStoreApps(apps, { device: 'mobile', type: 'Banca', minPrice: 19.99, maxPrice: 20 })).toEqual([apps[1]])
    expect(filterStoreApps(apps, { device: 'pc', type: 'Banca' })).toEqual([])
    expect(filterStoreApps(apps, { search: 'MAGICAS', maxPrice: 0 })).toEqual([apps[0]])
  })

  it('includes free applications by default', () => {
    expect(filterStoreApps(apps)).toEqual(apps)
  })
})
