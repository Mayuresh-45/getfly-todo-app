import { useEffect, useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Menu } from 'lucide-react';
import Sidebar from '../components/Sidebar.jsx';
import NewTaskModal from '../components/NewTaskModal.jsx';
import Toast from '../components/Toast.jsx';
import { useTasks } from '../context/TasksContext.jsx';

export default function AppLayout() {
  const [navOpen, setNavOpen] = useState(false);
  const { notice, clearNotice } = useTasks();

  // Mobile drawer: close on Escape and lock background scroll while it is open.
  useEffect(() => {
    if (!navOpen) return undefined;
    const onKey = (event) => {
      if (event.key === 'Escape') setNavOpen(false);
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', onKey);
    };
  }, [navOpen]);

  return (
    <div className="flex min-h-screen min-w-0 overflow-x-clip bg-canvas">
      {/* Persistent navigation rail on desktop */}
      <div className="sticky top-0 hidden h-screen shrink-0 md:block">
        <Sidebar />
      </div>

      {/* Off-canvas navigation on small screens */}
      {navOpen ? (
        <div
          className="fixed inset-0 z-40 md:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Navigation"
        >
          <div
            className="absolute inset-0 animate-fade bg-ink/45"
            onClick={() => setNavOpen(false)}
          />
          <div className="absolute inset-y-0 left-0 animate-slide-in shadow-md">
            <Sidebar onNavigate={() => setNavOpen(false)} />
          </div>
        </div>
      ) : null}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex items-center gap-2.5 border-b border-line bg-canvas/95 px-4 py-2.5 backdrop-blur md:hidden">
          <button
            type="button"
            onClick={() => setNavOpen(true)}
            aria-label="Open navigation"
            aria-expanded={navOpen}
            className="flex h-8 w-8 items-center justify-center rounded-md border border-line bg-surface text-ink-soft transition-colors hover:bg-surface-muted hover:text-ink"
          >
            <Menu size={16} aria-hidden="true" />
          </button>
          <span className="font-display text-[15px] font-medium tracking-[-0.01em] text-ink">
            TaskFlow
          </span>
        </header>

        <main className="mx-auto w-full min-w-0 max-w-6xl flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <Outlet />
        </main>
      </div>

      <NewTaskModal />

      {notice ? <Toast notice={notice} onClose={clearNotice} /> : null}
    </div>
  );
}
