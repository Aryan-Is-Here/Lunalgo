import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import '@fontsource-variable/archivo/standard.css'
import '@fontsource/anton/latin.css'
import './styles/global.css'
import './styles/home.css'
import './styles/inner.css'
import { App } from './App'

// Headlines are fitted to their column, so give the fonts a moment to arrive
// before the first paint instead of fitting twice.
const fonts = Promise.all([
  document.fonts.load('900 40px "Archivo Variable"'),
  document.fonts.load('400 40px "Anton"'),
])
const timeout = new Promise((resolve) => setTimeout(resolve, 1200))

Promise.race([fonts, timeout]).catch(() => undefined).then(() => {
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <BrowserRouter basename={import.meta.env.BASE_URL.replace(/\/$/, '')}>
        <App />
      </BrowserRouter>
    </StrictMode>,
  )
})
