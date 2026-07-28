function inline(text, keyPrefix) {
  const parts = text.split(/(\*\*.+?\*\*|`.+?`)/g).filter(Boolean);
  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={`${keyPrefix}-${i}`} className="text-omni-navy">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('`') && part.endsWith('`')) {
      return (
        <code key={`${keyPrefix}-${i}`} className="bg-omni-line/60 rounded px-1 py-0.5 text-[13px] font-mono">
          {part.slice(1, -1)}
        </code>
      );
    }
    return <span key={`${keyPrefix}-${i}`}>{part}</span>;
  });
}

export function MarkdownView({ markdown }) {
  const lines = markdown.split('\n');
  const blocks = [];
  let list = null;

  const flushList = () => {
    if (list) {
      blocks.push(list);
      list = null;
    }
  };

  lines.forEach((raw, i) => {
    const line = raw.trim();
    if (line === '') {
      flushList();
      return;
    }
    if (line.startsWith('# ')) {
      flushList();
      blocks.push(
        <h1 key={i} className="font-display text-2xl font-semibold text-omni-navy mb-4">
          {inline(line.slice(2), i)}
        </h1>
      );
      return;
    }
    if (line.startsWith('## ')) {
      flushList();
      blocks.push(
        <h2
          key={i}
          className="font-display text-sm font-semibold uppercase tracking-wide text-omni-teal mt-6 mb-2 border-t border-omni-line pt-4 first:border-0 first:pt-0 first:mt-0"
        >
          {inline(line.slice(3), i)}
        </h2>
      );
      return;
    }
    const ol = line.match(/^(\d+)\.\s+(.*)/);
    if (ol) {
      if (!list || list.type !== 'ol') {
        flushList();
        list = { type: 'ol', items: [] };
      }
      list.items.push(inline(ol[2], `${i}`));
      return;
    }
    if (line.startsWith('- ') || line.startsWith('* ')) {
      if (!list || list.type !== 'ul') {
        flushList();
        list = { type: 'ul', items: [] };
      }
      list.items.push(inline(line.slice(2), `${i}`));
      return;
    }
    flushList();
    blocks.push(
      <p key={i} className="text-sm leading-relaxed text-omni-navy/90 mb-2">
        {inline(line, i)}
      </p>
    );
  });
  flushList();

  return (
    <div>
      {blocks.map((b, i) => {
        if (b && b.type === 'ol') {
          return (
            <ol key={`list-${i}`} className="list-decimal list-inside text-sm space-y-1 mb-3 pl-1">
              {b.items.map((item, j) => (
                <li key={j}>{item}</li>
              ))}
            </ol>
          );
        }
        if (b && b.type === 'ul') {
          return (
            <ul key={`list-${i}`} className="list-disc list-inside text-sm space-y-1 mb-3 pl-1">
              {b.items.map((item, j) => (
                <li key={j}>{item}</li>
              ))}
            </ul>
          );
        }
        return b;
      })}
    </div>
  );
}
