export const storeDevices = ['pc', 'mobile']

// Todas las aplicaciones de la tienda comparten estos datos.
export class StoreApp {
  constructor({ id, name, type, devices, logo = null, logoThumbnail = null, logoScale = 1, description = '', price = 0, downloadLinks = {} }) {
    if (!id || !name || !type || !Array.isArray(devices) || !devices.length || devices.some((device) => !storeDevices.includes(device))) {
      throw new Error(`Aplicación inválida: ${id ?? 'sin id'}`)
    }
    if (!Number.isFinite(price) || price < 0 || !Number.isFinite(logoScale) || logoScale <= 0) {
      throw new Error(`Precio o escala de logo inválidos: ${id}`)
    }
    this.id = id
    this.name = name
    this.type = type
    this.devices = [...new Set(devices)]
    this.logo = logo
    this.logoThumbnail = logoThumbnail
    this.logoScale = logoScale
    this.description = description
    this.price = price
    this.downloadLinks = { ...downloadLinks }
  }

  getDownloadOptions() {
    return this.devices.map((device) => ({ device, url: this.downloadLinks[device] ?? null }))
  }
}
