import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import { ErrorBoundary } from './components/ErrorBoundary.tsx';
import './index.css';

if (typeof window !== 'undefined') {
  window.addEventListener(
    'error',
    (event) => {
      if (event.filename && event.filename.startsWith('chrome-extension://')) {
        event.preventDefault();
      }
    },
    true
  );

  window.addEventListener('unhandledrejection', (event) => {
    const reason = event.reason as { stack?: string; message?: string } | undefined;
    const stack = typeof reason?.stack === 'string' ? reason.stack : '';
    const message = typeof reason?.message === 'string' ? reason.message : '';
    if (
      stack.includes('chrome-extension://') ||
      message.includes('Failed to connect to MetaMask')
    ) {
      event.preventDefault();
    }
  });
}

createRoot(document.getElementById('root')!).render(
  <ErrorBoundary>
    <App />
  </ErrorBoundary>
);
