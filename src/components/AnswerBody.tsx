import type { ReactNode } from 'react';

interface AnswerBodyProps {
  markdown: string;
}

function renderInlineFormatting(text: string): ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={idx} className="font-semibold text-[var(--ink)]">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <span key={idx}>{part}</span>;
  });
}

export function AnswerBody({ markdown }: AnswerBodyProps) {
  const lines = markdown.split(/\r?\n/);
  const blocks: ReactNode[] = [];
  let listBuffer: string[] = [];

  const flushList = (keyPrefix: string) => {
    if (listBuffer.length === 0) return;
    blocks.push(
      <ul key={`${keyPrefix}-list`} className="my-2.5 space-y-1.5 pl-4 text-[15px] leading-relaxed text-[var(--ink)]">
        {listBuffer.map((item, i) => (
          <li key={i} className="relative pl-3 before:absolute before:left-0 before:top-[0.65em] before:h-1 before:w-1 before:rounded-full before:bg-[var(--accent)]">
            {renderInlineFormatting(item)}
          </li>
        ))}
      </ul>
    );
    listBuffer = [];
  };

  lines.forEach((rawLine, index) => {
    const line = rawLine.trim();
    if (!line) {
      flushList(`empty-${index}`);
      return;
    }

    if (line.startsWith('### ')) {
      flushList(`h3-${index}`);
      blocks.push(
        <h4
          key={`h3-${index}`}
          className="mt-5 first:mt-0 border-b border-[var(--rule)] pb-1 text-sm font-semibold tracking-wide text-[var(--ink)]"
        >
          {line.slice(4).trim()}
        </h4>
      );
      return;
    }

    if (line.startsWith('## ')) {
      flushList(`h2-${index}`);
      blocks.push(
        <h4
          key={`h2-${index}`}
          className="mt-5 first:mt-0 border-b border-[var(--rule)] pb-1 text-sm font-semibold tracking-wide text-[var(--ink)]"
        >
          {line.slice(3).trim()}
        </h4>
      );
      return;
    }

    if (line.startsWith('- ') || line.startsWith('* ')) {
      listBuffer.push(line.slice(2).trim());
      return;
    }

    flushList(`p-${index}`);
    blocks.push(
      <p key={`p-${index}`} className="my-2.5 text-[15px] leading-relaxed text-[var(--ink)]">
        {renderInlineFormatting(line)}
      </p>
    );
  });

  flushList('end');

  return <div className="max-w-prose">{blocks}</div>;
}
