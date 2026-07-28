import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import PageHeader from '../components/PageHeader.jsx';
import { fetchPRDs } from '../lib/prds.js';

export default function History() {
  const [prds, setPrds] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPRDs()
      .then(setPrds)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <>
      <PageHeader title="History" subtitle="Every PRD you've created, saved to your account." />

      <div className="px-4 md:px-6 py-6">
        <div className="bg-white rounded-xl p-5 md:p-6">
          {loading && <p className="text-sm text-omni-navy/40">Loading…</p>}

          {!loading && prds.length === 0 && (
            <div className="text-center py-10">
              <p className="text-sm text-omni-navy/50 mb-4">Nothing here yet.</p>
              <Link
                to="/new"
                className="inline-block bg-omni-coral hover:bg-omni-coral/90 text-omni-navy text-sm font-medium px-4 py-2 rounded-md transition-colors"
              >
                Create your first PRD
              </Link>
            </div>
          )}

          <div className="space-y-3">
            {prds.map((prd) => (
              <Link
                key={prd.id}
                to={`/history/${prd.id}`}
                className="flex items-center justify-between border border-omni-navy/70 rounded-lg px-4 py-3.5 hover:border-omni-blue transition-colors"
              >
                <div className="min-w-0">
                  <p className="text-sm font-medium text-omni-navy truncate">{prd.title}</p>
                  <p className="text-xs text-omni-navy/40 mt-0.5">
                    {prd.vertical} &middot; {prd.channel} &middot;{' '}
                    {new Date(prd.created_at).toLocaleDateString()}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
