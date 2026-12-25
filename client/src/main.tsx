import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { StrictMode, useSyncExternalStore } from 'react';
import { createRoot } from 'react-dom/client';
import { getToken } from './api';
import { AuthForm } from './components/AuthForm';
import { Dashboard } from './components/Dashboard';
import './index.css';

const queryClient = new QueryClient({ defaultOptions: { queries: { retry: 1 } } });

const subscribe = (onChange: () => void) => {
  const handle = () => {
    if (!getToken()) queryClient.clear(); // never show another account's cache
    onChange();
  };
  window.addEventListener('auth', handle);
  return () => { window.removeEventListener('auth', handle); };
};

function App() {
  const token = useSyncExternalStore(subscribe, getToken);
  return token ? <Dashboard /> : <AuthForm />;
}

const root = document.getElementById('root');
if (!root) throw new Error('Missing #root');
createRoot(root).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <App />
    </QueryClientProvider>
  </StrictMode>,
);
