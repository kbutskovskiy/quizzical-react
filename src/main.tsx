import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import Quizzical from './components/Quizzical';
import './style.css';

const root = document.getElementById('root');
if (!root) throw new Error('Missing root element');

createRoot(root).render(
  <StrictMode>
    <main>
      <Quizzical />
    </main>
  </StrictMode>,
);
