import { useCallback, useEffect, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';
import { StudioPage } from './pages/StudioPage';
import { getActiveSession } from './lib/storage';
import { AuthSession } from './types/studio';

export function App() {
  const [session, setSession] = useState<AuthSession | null>(null);
  const [checking, setChecking] = useState(true);

  const refreshSession = useCallback(async () => {
    const active = await getActiveSession();
    setSession(active);
    setChecking(false);
  }, []);

  useEffect(() => {
    refreshSession();
  }, [refreshSession]);

  if (checking) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#FFFBF5] text-sm font-semibold text-[#6C6057]">
        Cargando estudio...
      </div>
    );
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route
          path="/login"
          element={
            session ? <Navigate to="/studio" replace /> : <LoginPage onSuccess={refreshSession} />
          }
        />
        <Route
          path="/studio"
          element={
            session ? (
              <StudioPage session={session} onLogout={() => setSession(null)} />
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
