import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { LangProvider } from './i18n/context'
import MotionTier from './components/MotionTier'
import DomTranslator from './i18n/DomTranslator'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <LangProvider>
      <MotionTier>
        <App />
        <DomTranslator />
      </MotionTier>
    </LangProvider>
  </StrictMode>,
)
