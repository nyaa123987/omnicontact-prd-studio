import { Link } from 'react-router-dom';
import { Menu, Plus } from 'lucide-react';

export default function MobileBar({ onMenuClick }) {
  return (
    <header className="md:hidden sticky top-0 z-20 bg-white border-b border-omni-line h-14 px-4 flex items-center justify-between shrink-0">
      <button onClick={onMenuClick} aria-label="Open menu" className="text-omni-navy/70 hover:text-omni-navy">
        <Menu size={22} />
      </button>
      <span className="font-display font-bold text-omni-blue">PRD Studio</span>
      <Link
        to="/new"
        className="flex items-center gap-1 bg-omni-coral hover:bg-omni-coral/90 text-white text-xs font-semibold px-3 py-1.5 rounded-md transition-colors"
      >
        <Plus size={14} />
        New PRD
      </Link>
    </header>
  );
}
