import { useEffect } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import { ContentProvider } from './context/ContentContext';
import { MusicProvider } from './context/MusicContext';
import { CursorGlow } from './components/CursorGlow';
import { DiaryJourney } from './diary/DiaryJourney';
import { SecretPage } from './pages/SecretPage';
import { AdminPage } from './pages/AdminPage';

/**
 * The public site is now one sequential diary. Every public address renders the diary
 * at its saved page, so old links and a typed /final-surprise cannot skip the journey.
 * Only the private editor and the server-protected hidden room have their own screens.
 */
function AppInner() {
  const location = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  }, [location.pathname]);

  return (
    <div className="relative min-h-screen overflow-x-hidden">
      <Routes location={location}>
        <Route path="/admin" element={<AdminPage />} />
        <Route path="/admin/*" element={<AdminPage />} />
        <Route path="/secret" element={<SecretPage />} />
        <Route path="*" element={<DiaryJourney />} />
      </Routes>
      <CursorGlow />
    </div>
  );
}

export default function App() {
  return (
    <ContentProvider>
      <MusicProvider>
        <AppInner />
      </MusicProvider>
    </ContentProvider>
  );
}
