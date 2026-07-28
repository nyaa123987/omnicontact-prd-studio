import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import PageHeader from '../components/PageHeader.jsx';
import PRDDisplay from '../components/PRDDisplay.jsx';
import { generatePRD, generateEdgeCases } from '../lib/ai.js';
import { createPRDRecord, updatePRDRecord } from '../lib/prds.js';
import { incrementGenerationCount } from '../lib/account.js';

const VERTICALS = ['Telecom', 'EdTech', 'InsureTech', 'General / cross-vertical'];
const CHANNELS = ['Voice', 'Chat', 'Email', 'Social', 'Omnichannel (multiple)'];

export default function NewPRD() {
  const navigate = useNavigate();
  const [notes, setNotes] = useState('');
  const [vertical, setVertical] = useState(VERTICALS[0]);
  const [channel, setChannel] = useState(CHANNELS[4]);
  const [markdown, setMarkdown] = useState('');
  const [loading, setLoading] = useState(false);
  const [qaLoading, setQaLoading] = useState(false);
  const [error, setError] = useState('');
  const [savedId, setSavedId] = useState(null);

  const qaDone = markdown.includes('Edge cases & error states');

  const handleCreate = async () => {
    if (!notes.trim() || loading) return;
    setLoading(true);
    setError('');
    setMarkdown('');
    setSavedId(null);

    try {
      const draftMarkdown = await generatePRD({ notes: notes.trim(), vertical, channel });
      const titleMatch = draftMarkdown.match(/^#\s+(.*)/m);
      const title = titleMatch ? titleMatch[1] : notes.trim().slice(0, 60);

      const record = await createPRDRecord({
        title,
        notes: notes.trim(),
        vertical,
        channel,
        markdown: draftMarkdown
      });

      // Lifetime counter — doesn't decrease if this PRD is deleted later.
      await incrementGenerationCount().catch(() => {});

      setMarkdown(draftMarkdown);
      setSavedId(record.id);
    } catch (e) {
      setError('Could not generate a PRD right now. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleRunQAPass = async () => {
    if (!savedId) return;
    setQaLoading(true);
    setError('');
    try {
      const edgeCases = await generateEdgeCases({ draftMarkdown: markdown });
      const updatedMarkdown = `${markdown}\n\n${edgeCases}`;
      await updatePRDRecord(savedId, { markdown: updatedMarkdown });
      setMarkdown(updatedMarkdown);
    } catch (e) {
      setError('QA pass failed. Please try again.');
    } finally {
      setQaLoading(false);
    }
  };

  return (
    <>
      <PageHeader title="New PRD" subtitle="Turn a rough feature idea into a structured draft." />

      <div className="px-4 md:px-6 py-6 space-y-6">
        <div className="bg-white rounded-xl p-5 md:p-6">
          <label className="block text-xs font-medium text-omni-navy/60 mb-2">New feature idea</label>
          <input
            type="text"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Create new PRD"
            onKeyDown={(e) => e.key === 'Enter' && handleCreate()}
            className="input"
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-3">
            <div>
              <label className="block text-xs font-medium text-omni-navy/60 mb-1">Client vertical</label>
              <select
                value={vertical}
                onChange={(e) => setVertical(e.target.value)}
                className="w-full border border-omni-line rounded-md px-3 py-2 text-sm bg-white"
              >
                {VERTICALS.map((v) => (
                  <option key={v}>{v}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-omni-navy/60 mb-1">Primary channel</label>
              <select
                value={channel}
                onChange={(e) => setChannel(e.target.value)}
                className="w-full border border-omni-line rounded-md px-3 py-2 text-sm bg-white"
              >
                {CHANNELS.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </div>
          </div>

          <button onClick={handleCreate} disabled={loading || !notes.trim()} className="btn-primary bg-omni-coral hover:bg-omni-coral/90 text-omni-navy text-sm font-medium px-4 py-2 rounded-md transition-colors w-full mt-4">
            {loading ? 'Creating…' : 'Create'}
          </button>

          {error && <p className="text-sm text-omni-coral mt-3">{error}</p>}
        </div>

        {loading && !markdown && (
          <div className="bg-white rounded-xl p-8 text-center">
            <p className="text-sm text-omni-navy/50">Drafting your PRD…</p>
          </div>
        )}

        {markdown && (
          <>
            <PRDDisplay
              markdown={markdown}
              filename="omnicontact-prd.pdf"
              extraActions={
                !qaDone && (
                  <button
                    onClick={handleRunQAPass}
                    disabled={qaLoading}
                    className="border border-omni-teal text-omni-teal hover:bg-omni-teal/10 disabled:opacity-50 text-sm font-medium px-4 py-2 rounded-md transition-colors"
                  >
                    {qaLoading ? 'Running QA pass…' : 'Run QA edge-case pass'}
                  </button>
                )
              }
            />
            {savedId && (
              <button
                onClick={() => navigate(`/history/${savedId}`)}
                className="text-sm font-medium text-omni-teal hover:underline"
              >
                View in History →
              </button>
            )}
          </>
        )}
      </div>
    </>
  );
}
