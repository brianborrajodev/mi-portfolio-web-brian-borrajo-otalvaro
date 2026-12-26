import Home from './pages/Home.jsx'
import Projects from './pages/Projects.jsx'
import Contact from './pages/Contact.jsx'
import Store from './pages/Store.jsx'

const routes = [
  { path: '/', element: <Home /> },
  { path: '/proyectos', element: <Projects /> },
  { path: '/tienda', element: <Store /> },
  { path: '/contacto', element: <Contact /> },
]

export default routes
