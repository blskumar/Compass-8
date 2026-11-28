import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import { AuthProvider } from './context/AuthContext.tsx';
import { ClassProvider } from './context/ClassContext.tsx';
import { MentorProvider } from './context/MentorContext.tsx';
import { SoundProvider } from './context/SoundContext.tsx';
import { ThemeProvider } from './context/ThemeContext.tsx';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <ThemeProvider>
    <SoundProvider>
      <MentorProvider>
        <ClassProvider>
          <AuthProvider>
            <App />
          </AuthProvider>
        </ClassProvider>
      </MentorProvider>
    </SoundProvider>
  </ThemeProvider>
);
