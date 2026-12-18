import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import AuthContext from './context/AuthContext.jsx'
import ErrorBoundary from './components/ErrorBoundary.jsx'

createRoot(document.getElementById('root')).render(
  <ErrorBoundary>
    <AuthContext>
      <App />
    </AuthContext>
  </ErrorBoundary>,
)

// Vite fires this when a lazy chunk fails to preload (stale chunk after redeploy).
window.addEventListener('vite:preloadError', (event) => {
  event.preventDefault();
  import('./utils/lazyWithRetry').then(m => m.reloadOnceForFreshChunks());
});
