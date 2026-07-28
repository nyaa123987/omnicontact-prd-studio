import { NavLink } from 'react-router-dom';
import { LayoutGrid, FilePlus2, History, Settings, X } from 'lucide-react';

const navItems = [
  { to: '/', label: 'Dashboard', icon: LayoutGrid, end: true },
  { to: '/new', label: 'New PRD', icon: FilePlus2 },
  { to: '/history', label: 'History', icon: History },
  { to: '/settings', label: 'Settings', icon: Settings }
];

export default function Sidebar({ open, onClose }) {
  return (
    <>
      {/* Mobile backdrop */}
      {open && (
        <div className="fixed inset-0 bg-black/40 z-30 md:hidden" onClick={onClose} aria-hidden="true" />
      )}

      <aside
        className={`
          fixed z-40 md:z-0 top-0 left-0 h-full w-64 bg-white border-r border-omni-line
          flex flex-col transition-transform duration-200 ease-out
          md:static md:translate-x-0
          ${open ? 'translate-x-0' : '-translate-x-full'}
        `}
      >
        <div className="flex items-center justify-between px-6 h-16">
          <span className="font-display font-bold text-xl text-omni-blue tracking-tight">
            PRD Studio
          </span>
          <button className="md:hidden text-omni-navy/50 hover:text-omni-navy" onClick={onClose} aria-label="Close menu">
            <X size={20} />
          </button>
        </div>

        <nav className="flex-1 px-4 py-4 space-y-1">
          {navItems.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-colors ${
                  isActive ? 'bg-omni-bg text-omni-navy' : 'text-omni-navy/70 hover:bg-omni-bg/60 hover:text-omni-navy'
                }`
              }
            >
              <Icon size={19} strokeWidth={1.8} />
              {label}
            </NavLink>
          ))}
        </nav>
      </aside>
    </>
  );
}
