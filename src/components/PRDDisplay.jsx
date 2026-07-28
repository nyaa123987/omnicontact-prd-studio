import { MarkdownView } from '../lib/markdown.jsx';
import { downloadElementAsPDF } from '../lib/pdf.js';

export default function PRDDisplay({ markdown, filename = 'omnicontact-prd.pdf', extraActions = null }) {
  if (!markdown) return null;

  const handleDownload = () => downloadElementAsPDF('prd-content', filename);

  return (
    <div className="bg-white rounded-xl p-6">
      <div id="prd-content">
        <MarkdownView markdown={markdown} />
      </div>

      <div className="no-print flex flex-wrap gap-3 mt-6 pt-5 border-t border-omni-line">
        {extraActions}
        <button
          onClick={handleDownload}
          className="bg-omni-navy hover:bg-omni-blue text-white text-sm font-medium px-4 py-2 rounded-md transition-colors ml-auto"
        >
          Download as PDF
        </button>
      </div>
    </div>
  );
}
