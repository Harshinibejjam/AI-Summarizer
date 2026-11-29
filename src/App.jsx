import { useState } from 'react';
import Navbar from './components/Navbar.jsx';
import HomePage from './pages/HomePage.jsx';
import SummarizerPage from './pages/SummarizerPage.jsx';

/**
 * Root component. A tiny state-based "router" is enough for two pages and avoids
 * an extra dependency (react-router) in this frontend-only project.
 */
export default function App() {
  const [page, setPage] = useState('home'); // 'home' | 'summarize'
  const [tab, setTab] = useState('youtube');

  const navigate = (next) => {
    setPage(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const startWith = (tabId) => {
    setTab(tabId);
    navigate('summarize');
  };

  return (
    <div className="page-bg min-h-screen">
      <Navbar page={page} onNavigate={navigate} />
      <main>
        {page === 'home' ? <HomePage onStart={startWith} /> : <SummarizerPage initialTab={tab} />}
      </main>
    </div>
  );
}
