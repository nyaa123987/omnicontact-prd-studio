import { useAuth } from '../context/AuthContext.jsx';

export default function PageHeader({ title, subtitle }) {
  const { profile } = useAuth();
  const initial = profile?.first_name?.[0]?.toUpperCase() || '?';

  return (
    <div className="bg-white border-b border-omni-line px-4 md:px-6 py-5 flex items-center justify-between gap-4">
      <div className="min-w-0">
        <h1 className="font-display text-xl md:text-2xl font-bold text-omni-navy truncate">{title}</h1>
        {subtitle && <p className="text-sm text-omni-navy/50 mt-1">{subtitle}</p>}
      </div>
      <div className="w-10 h-10 rounded-full bg-omni-blue text-white flex items-center justify-center font-semibold shrink-0">
        {initial}
      </div>
    </div>
  );
}
