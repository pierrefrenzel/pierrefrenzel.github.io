import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import SiteApp from './site/SiteApp.jsx'
import './site/site.css'
import { perf } from './utils/perf'

perf.start('prêt_total')

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <SiteApp />
  </StrictMode>,
)
