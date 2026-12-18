import {
  Calendar,
  Check,
  LayoutDashboard,
  ListChecks,
  LogOut,
  Settings,
  User,
} from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import Avatar from './ui/Avatar.jsx';

const PRIMARY = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/tasks', label: 'My Tasks', icon: ListChecks },
  { to: '/calendar', label: 'Calendar', icon: Calendar },
];

const SECONDARY = [
  { to: '/settings', label: 'Settings', icon: Settings },
  { to: '/profile', label: 'Profile', icon: User },
];

// Shared nav row. The active route is marked three ways — a sage rail marker,
// a soft raised background and a highlighted icon/label — so it stays legible
// without relying on colour alone.
function NavItem({ to, label, icon: Icon, end, onNavigate }) {
  return (
    <NavLink
      to={to}
      end={end}
      onClick={onNavigate}
      className={({ isActive }) =>
        [
          'group relative flex items-center gap-2.5 rounded-md px-2.5 py-2 text-[13.5px]',
          'transition-colors duration-150 outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sidebar-accent',
          isActive
            ? 'bg-sidebar-hover font-medium text-sidebar-text-strong'
            : 'text-sidebar-text hover:bg-sidebar-hover hover:text-sidebar-text-strong',
        ].join(' ')
      }
    >
      {({ isActive }) => (
        <>
          <span
            aria-hidden="true"
            className={[
              'absolute left-0 top-1/2 h-4 w-[3px] -translate-y-1/2 rounded-full bg-sidebar-accent transition-opacity duration-150',
              isActive ? 'opacity-100' : 'opacity-0',
            ].join(' ')}
          />
          <Icon
            size={16}
            strokeWidth={2}
            aria-hidden="true"
            className={isActive ? 'text-sidebar-accent' : 'text-current'}
          />
          <span className="truncate">{label}</span>
        </>
      )}
    </NavLink>
  );
}

function GroupLabel({ children }) {
  return (
    <p className="px-2.5 pb-1 pt-2 text-[10.5px] font-semibold uppercase tracking-[0.08em] text-sidebar-text/55">
      {children}
    </p>
  );
}

export default function Sidebar({ onNavigate }) {
  const { user, logout } = useAuth();

  const handleLogout = () => {
    onNavigate?.();
    logout();
  };

  return (
    <aside className="flex h-full w-[248px] flex-col bg-sidebar text-sidebar-text">
      {/* Brand */}
      <div className="flex items-center gap-2.5 px-4 py-4">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-accent text-white">
          <Check size={17} strokeWidth={3} aria-hidden="true" />
        </span>
        <div className="min-w-0 leading-tight">
          <p className="font-display text-[16px] font-medium tracking-[-0.01em] text-sidebar-text-strong">
            TaskFlow
          </p>
          <p className="mt-0.5 text-[11px] text-sidebar-text">by GetFly</p>
        </div>
      </div>

      <nav aria-label="Main" className="scroll-slim flex-1 overflow-y-auto px-2.5 pb-3 pt-1">
        <GroupLabel>Workspace</GroupLabel>
        <div className="space-y-0.5">
          {PRIMARY.map((item) => (
            <NavItem key={item.to} {...item} onNavigate={onNavigate} />
          ))}
        </div>

        <GroupLabel>Account</GroupLabel>
        <div className="space-y-0.5">
          {SECONDARY.map((item) => (
            <NavItem key={item.to} {...item} onNavigate={onNavigate} />
          ))}
        </div>
      </nav>

      {/* User identity */}
      <div className="border-t border-sidebar-line p-2.5">
        <div className="flex items-center gap-1">
          <NavLink
            to="/profile"
            onClick={onNavigate}
            className="flex min-w-0 flex-1 items-center gap-2.5 rounded-md px-1.5 py-1.5 outline-none transition-colors hover:bg-sidebar-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sidebar-accent"
          >
            <Avatar name={user?.name} size="sm" aria-hidden="true" />
            <span className="min-w-0 leading-tight">
              <span className="block truncate text-[12.5px] font-medium text-sidebar-text-strong">
                {user?.name ?? 'Account'}
              </span>
              <span className="block truncate text-[11px] text-sidebar-text">
                {user?.email ?? ''}
              </span>
            </span>
          </NavLink>

          <button
            type="button"
            onClick={handleLogout}
            aria-label="Log out"
            title="Log out"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-sidebar-text outline-none transition-colors hover:bg-sidebar-hover hover:text-sidebar-text-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sidebar-accent"
          >
            <LogOut size={15} aria-hidden="true" />
          </button>
        </div>
      </div>
    </aside>
  );
}
