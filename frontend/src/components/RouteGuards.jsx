import { Check, Loader2 } from 'lucide-react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

// Branded full-screen state shown while the session is being restored.
export function FullPageLoader({ label = 'Loading your workspace…' }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-canvas">
      <span className="flex h-9 w-9 items-center justify-center rounded-md bg-accent text-white">
        <Check size={18} strokeWidth={3} aria-hidden="true" />
      </span>
      <p className="font-display text-[16px] font-medium tracking-[-0.01em] text-ink">
        TaskFlow
      </p>
      <span className="flex items-center gap-2 text-[12.5px] text-muted">
        <Loader2 size={14} className="animate-spin" aria-hidden="true" />
        {label}
      </span>
    </div>
  );
}

// Blocks the application until a valid session exists; otherwise sends the
// visitor to the login screen, remembering where they were headed.
export function RequireAuth({ children }) {
  const { status } = useAuth();
  const location = useLocation();

  if (status === 'loading') return <FullPageLoader />;
  if (status !== 'authenticated') {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }
  return children;
}

// Keeps signed-in users away from the login and registration screens.
export function PublicOnly({ children }) {
  const { status } = useAuth();

  if (status === 'loading') return <FullPageLoader />;
  if (status === 'authenticated') return <Navigate to="/" replace />;
  return children;
}
