import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import PageHeader from '../components/PageHeader.jsx';
import StatCard from '../components/StatCard.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { fetchPRDs } from '../lib/prds.js';

function isToday(dateStr) {
  const d = new Date(dateStr);
  const now = new Date();
  return (
    d.getDate() === now.getDate() &&
    d.getMonth() === now.getMonth() &&
    d.getFullYear() === now.getFullYear()
  );
}

export default function Dashboard() {
  const { profile } = useAuth();
  const [prds, setPrds] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPRDs()
      .then(setPrds)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const totalPRDs = prds.length;
  const generatedToday = prds.filter((p) => isToday(p.created_at)).length;
  // Lifetime count of AI generations, kept in profiles.total_generations so it
  // doesn't drop if a PRD is later deleted — see supabase/schema.sql.
  const aiGenerations = profile?.total_generations ?? 0;
  // Estimated: each AI-drafted PRD saves roughly 2 hours vs. writing one from scratch manually.
  const hoursSaved = aiGenerations * 2;

  const firstName = profile?.first_name || '';

  return (
    <>
      <PageHeader title={`Hello, ${firstName} 👋`} subtitle="Let's build something amazing today." />

      <div className="px-4 md:px-6 py-6 space-y-6">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard label="Total PRDs" value={totalPRDs} />
          <StatCard label="Generated Today" value={generatedToday} />
          <StatCard label="Hours Saved" value={hoursSaved} />
          <StatCard label="AI Generations" value={aiGenerations} />
        </div>

        <div className="bg-white rounded-xl p-5 md:p-6">
          <h2 className="font-display text-lg font-bold text-omni-navy mb-4">Recent PRDs</h2>

          {loading && <p className="text-sm text-omni-navy/40">Loading…</p>}

          {!loading && prds.length === 0 && (
            <div className="text-center py-10">
              <p className="text-sm text-omni-navy/50 mb-4">
                You haven't created a PRD yet — your first one is a minute away.
              </p>
              <Link
                to="/new"
                className="inline-block bg-omni-coral hover:bg-omni-coral/90 text-white text-sm font-medium px-4 py-2 rounded-md transition-colors"
              >
                Create your first PRD
              </Link>
            </div>
          )}

          <div className="space-y-3">
            {prds.slice(0, 5).map((prd) => (
              <Link
                key={prd.id}
                to={`/history/${prd.id}`}
                className="block border border-omni-navy/70 rounded-lg px-4 py-3.5 text-sm font-medium text-omni-navy hover:border-omni-blue hover:text-omni-blue transition-colors"
              >
                {prd.title}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
