import { useState } from 'react';
import Logo from './Logo.jsx';
import { CloseIcon, MenuIcon } from './Icons.jsx';

const LINKS = [
  { id: 'home', label: 'Home' },
  { id: 'summarize', label: 'Summarize' },
];

/**
 * Sticky top bar. `page` highlights the active link; `onNavigate(pageId)` switches pages.
 * On small screens the links collapse into a hamburger menu.
 */
export default function Navbar({ page, onNavigate }) {
  const [open, setOpen] = useState(false);

  const go = (id) => {
    setOpen(false);
    onNavigate(id);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-indigo-100/70 bg-white/75 backdrop-blur-xl">
      <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Logo onClick={() => go('home')} />

        {/* Desktop links */}
        <div className="hidden items-center gap-1 sm:flex">
          {LINKS.map((l) => (
            <button
              key={l.id}
              onClick={() => go(l.id)}
              className={`rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
                page === l.id ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {l.label}
            </button>
          ))}
          <button
            onClick={() => go('summarize')}
            className="gradient-brand ml-2 rounded-full px-5 py-2 text-sm font-semibold text-white shadow-lg shadow-indigo-500/30 transition-transform hover:scale-[1.03] active:scale-95"
          >
            Try it free
          </button>
        </div>

        {/* Mobile toggle */}
        <button
          className="grid h-10 w-10 place-items-center rounded-xl text-slate-700 hover:bg-indigo-50 sm:hidden"
          onClick={() => setOpen((o) => !o)}
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
        >
          {open ? <CloseIcon /> : <MenuIcon />}
        </button>
      </nav>

      {open && (
        <div className="animate-fade-up border-t border-indigo-100 bg-white px-4 pb-4 pt-2 sm:hidden">
          {LINKS.map((l) => (
            <button
              key={l.id}
              onClick={() => go(l.id)}
              className={`block w-full rounded-xl px-4 py-3 text-left text-sm font-semibold ${
                page === l.id ? 'bg-indigo-50 text-indigo-700' : 'text-slate-700'
              }`}
            >
              {l.label}
            </button>
          ))}
        </div>
      )}
    </header>
  );
}
