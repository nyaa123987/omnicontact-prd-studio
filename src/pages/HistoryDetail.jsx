import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Pencil, Save, Trash2, X } from 'lucide-react';
import PageHeader from '../components/PageHeader.jsx';
import PRDDisplay from '../components/PRDDisplay.jsx';
import { deletePRDRecord, fetchPRDById, updatePRDRecord } from '../lib/prds.js';
import { generateEdgeCases } from '../lib/ai.js';

export default function HistoryDetail() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [prd, setPrd] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [draftText, setDraftText] = useState('');
  const [saving, setSaving] = useState(false);
  const [qaLoading, setQaLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchPRDById(id)
      .then((data) => {
        setPrd(data);
        setDraftText(data.markdown);
      })
      .catch(() => setError('Could not load this PRD.'))
      .finally(() => setLoading(false));
  }, [id]);

  const handleSave = async () => {
    setSaving(true);
    setError('');
    try {
      const updated = await updatePRDRecord(id, { markdown: draftText });
      setPrd(updated);
      setEditing(false);
    } catch (e) {
      setError('Could not save your changes.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Delete this PRD? This cannot be undone.')) return;
    try {
      await deletePRDRecord(id);
      navigate('/history');
    } catch (e) {
      setError('Could not delete this PRD.');
    }
  };

  const handleRunQAPass = async () => {
    setQaLoading(true);
    setError('');
    try {
      const edgeCases = await generateEdgeCases({ draftMarkdown: prd.markdown });
      const updatedMarkdown = `${prd.markdown}\n\n${edgeCases}`;
      const updated = await updatePRDRecord(id, { markdown: updatedMarkdown });
      setPrd(updated);
      setDraftText(updatedMarkdown);
    } catch (e) {
      setError('QA pass failed. Please try again.');
    } finally {
      setQaLoading(false);
    }
  };

  if (loading) {
    return (
      <>
        <PageHeader title="History" />
        <div className="px-4 md:px-6 py-6">
          <p className="text-sm text-omni-navy/40">Loading…</p>
        </div>
      </>
    );
  }

  if (!prd) {
    return (
      <>
        <PageHeader title="History" />
        <div className="px-4 md:px-6 py-6">
          <p className="text-sm text-omni-coral">{error || 'PRD not found.'}</p>
        </div>
      </>
    );
  }

  return (
    <>
      <PageHeader title={prd.title} subtitle={`${prd.vertical} · ${prd.channel}`} />

      <div className="px-4 md:px-6 py-6 space-y-4">
        {error && <p className="text-sm text-omni-coral">{error}</p>}

        {editing ? (
          <div className="bg-white rounded-xl p-6">
            <textarea
              value={draftText}
              onChange={(e) => setDraftText(e.target.value)}
              className="w-full h-96 border border-omni-line rounded-md p-3 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-omni-teal/40"
            />
            <div className="flex gap-3 mt-4">
              <button
                onClick={handleSave}
                disabled={saving}
                className="flex items-center gap-1.5 bg-omni-teal hover:bg-omni-teal/90 text-white text-sm font-medium px-4 py-2 rounded-md transition-colors"
              >
                <Save size={16} />
                {saving ? 'Saving…' : 'Save changes'}
              </button>
              <button
                onClick={() => {
                  setDraftText(prd.markdown);
                  setEditing(false);
                }}
                className="flex items-center gap-1.5 border border-omni-line text-omni-navy/70 text-sm font-medium px-4 py-2 rounded-md hover:bg-omni-bg transition-colors"
              >
                <X size={16} />
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <PRDDisplay
            markdown={prd.markdown}
            filename={`${prd.title.replace(/\s+/g, '-').toLowerCase()}.pdf`}
            extraActions={
              <>
                {!prd.markdown.includes('Edge cases & error states') && (
                  <button
                    onClick={handleRunQAPass}
                    disabled={qaLoading}
                    className="flex items-center gap-1.5 border border-omni-teal text-omni-teal hover:bg-omni-teal/10 disabled:opacity-50 text-sm font-medium px-4 py-2 rounded-md transition-colors"
                  >
                    {qaLoading ? 'Running QA pass…' : 'Run QA edge-case pass'}
                  </button>
                )}
                <button
                  onClick={() => setEditing(true)}
                  className="flex items-center gap-1.5 border border-omni-line text-omni-navy/70 text-sm font-medium px-4 py-2 rounded-md hover:bg-omni-bg transition-colors"
                >
                  <Pencil size={15} />
                  Edit
                </button>
                <button
                  onClick={handleDelete}
                  className="flex items-center gap-1.5 border border-omni-coral/40 text-omni-coral text-sm font-medium px-4 py-2 rounded-md hover:bg-omni-coral/10 transition-colors"
                >
                  <Trash2 size={15} />
                  Delete
                </button>
              </>
            }
          />
        )}
      </div>
    </>
  );
}
