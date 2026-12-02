import { useState, Suspense, lazy } from 'react';

// Lazy-load the 3D world so it doesn't block the initial paint
const WorldCanvas = lazy(() => import('./world/WorldCanvas'));

// 2D classic fallback — the old cyberpunk portfolio
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Home from './pages/Home';

function ClassicPortfolio() {
  return (
    <BrowserRouter>
      <div className="relative min-h-screen w-full overflow-hidden bg-[#040706] text-slate-100 font-sans selection:bg-emerald-500 selection:text-black">
        <Navbar />
        <Routes>
          <Route path="*" element={<Home />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}

export default function App() {
  const [mode, setMode] = useState(() => {
    // Check for ?classic=1 query param or stored preference
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      if (params.get('classic') === '1') return 'classic';
    }
    return '3d';
  });

  if (mode === 'classic') {
    return <ClassicPortfolio />;
  }

  return (
    <Suspense
      fallback={
        <div
          style={{
            background: '#060E0A',
            height: '100vh',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#6BA88A',
            fontFamily: "'Inter', system-ui, sans-serif",
            gap: '16px',
          }}
        >
          <div style={{ fontSize: '3rem' }}>🏚</div>
          <p style={{ margin: 0, fontSize: '1.1rem', opacity: 0.8 }}>Loading the House of Aksht…</p>
        </div>
      }
    >
      <WorldCanvas onFallback={() => setMode('classic')} />
    </Suspense>
  );
}