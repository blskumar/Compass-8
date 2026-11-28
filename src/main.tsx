import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import { AuthProvider } from './context/AuthContext.tsx';
import { SoundProvider } from './context/SoundContext.tsx';
import { ThemeProvider } from './context/ThemeContext.tsx';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <ThemeProvider>
    <SoundProvider>
      <AuthProvider>
        <App />
      </AuthProvider>
    </SoundProvider>
  </ThemeProvider>
);
