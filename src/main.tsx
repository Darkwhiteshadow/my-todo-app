import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import bgImage from './assets/burning_cherry.jpeg'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <div
      style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        flexDirection: 'column',
        backgroundImage: `url(${bgImage})`,
        backgroundSize: 'cover',
        minHeight: '100vh',
        minWidth: '100vw',
        paddingBottom: '50px',
      }}
    >
      <App />
    </div>
  </StrictMode>,
)
