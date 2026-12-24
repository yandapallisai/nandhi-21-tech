import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { afterPaint } from './afterPaint.js'
import { applyPalette } from './palette.js'

applyPalette()

// The built page already holds its text, so that is shown before the interactive version starts.
afterPaint(() => createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
))
