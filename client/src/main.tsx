import { transactionTypeSchema } from '@app/shared';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

const root = document.getElementById('root');
if (!root) throw new Error('Missing #root');

createRoot(root).render(
  <StrictMode>
    <p>Shared types: {transactionTypeSchema.options.join(', ')}</p>
  </StrictMode>,
);
