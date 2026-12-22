import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import '@fontsource-variable/geist'
import '@fontsource-variable/geist-mono'
import './index.css'
import { App } from './App'

const root = document.getElementById('root')!
const app = (
  <StrictMode>
    <App />
  </StrictMode>
)
// production HTML is prerendered (scripts/prerender.mjs); the dev server renders from scratch
if (root.hasChildNodes()) hydrateRoot(root, app)
else createRoot(root).render(app)
