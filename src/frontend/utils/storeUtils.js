import { normalizeSearch } from './catalogUtils.js'

export function filterStoreApps(apps, { device = 'all', type = 'all', search = '', minPrice = 0, maxPrice = Infinity } = {}) {
  const query = normalizeSearch(search)
  return apps.filter((app) => (
    (device === 'all' || app.devices.includes(device)) &&
    (type === 'all' || app.type === type) &&
    app.price >= minPrice && app.price <= maxPrice &&
    (!query || normalizeSearch(`${app.name} ${app.type} ${app.description}`).includes(query))
  ))
}
