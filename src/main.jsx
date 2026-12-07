import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import Quizzical from './components/Quizzical';
import './style.css';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <main>
      <Quizzical />
    </main>
  </StrictMode>,
);
