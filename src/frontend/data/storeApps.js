import { StoreApp } from '../models/StoreApp.js'
import manaziaLogo from '../assets/manazia-app.jpeg'
import manaziaThumbnail from '../assets/manazia-icon.png'

export const storeApps = [
  new StoreApp({
    id: 'manazia',
    name: 'Manazia',
    type: 'Videojuego',
    price: 0,
    devices: ['pc', 'mobile'],
    logo: manaziaLogo,
    logoThumbnail: manaziaThumbnail,
    logoScale: 1.35,
    description: 'Juego de cartas coleccionables inspirado en Black Clover, con duelos de uno contra uno.',
    downloadLinks: { pc: null, mobile: null },
  }),
]
