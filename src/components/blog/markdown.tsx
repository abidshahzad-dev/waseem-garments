import { Fragment } from 'react';

/**
 * Tiny, safe Markdown renderer for blog posts written in the dashboard.
 * Supports: ## / ### headings, paragraphs, - and 1. lists, > quotes, **bold**, *italic*, [links](url).
 * It never injects raw HTML, so content cannot break the page.
 */
export function Markdown({ content }: { content: string }) {
  const blocks = content.replace(/\r\n/g, '\n').split(/\n{2,}/);
  return (
    <div className="prose-wg">
      {blocks.map((block, i) => (
        <Block key={i} block={block.trim()} />
      ))}
    </div>
  );
}

function Block({ block }: { block: string }) {
  if (!block) return null;
  const lines = block.split('\n');

  if (block.startsWith('### ')) return <h3>{inline(block.slice(4))}</h3>;
  if (block.startsWith('## ')) {
    const [heading, ...rest] = lines;
    return (
      <>
        <h2>{inline(heading.slice(3))}</h2>
        {rest.length > 0 && <Block block={rest.join('\n')} />}
      </>
    );
  }
  if (lines.every((l) => /^[-*] /.test(l))) {
    return <ul>{lines.map((l, i) => <li key={i}>{inline(l.slice(2))}</li>)}</ul>;
  }
  if (lines.every((l) => /^\d+\. /.test(l))) {
    return <ol>{lines.map((l, i) => <li key={i}>{inline(l.replace(/^\d+\. /, ''))}</li>)}</ol>;
  }
  if (lines.every((l) => l.startsWith('>'))) {
    return <blockquote>{inline(lines.map((l) => l.replace(/^>\s?/, '')).join(' '))}</blockquote>;
  }
  return (
    <p>
      {lines.map((l, i) => (
        <Fragment key={i}>
          {i > 0 && <br />}
          {inline(l)}
        </Fragment>
      ))}
    </p>
  );
}

function inline(text: string): React.ReactNode[] {
  const out: React.ReactNode[] = [];
  const pattern = /(\*\*[^*]+\*\*|\*[^*]+\*|\[[^\]]+\]\([^)\s]+\))/g;
  let last = 0;
  let match: RegExpExecArray | null;
  let key = 0;
  while ((match = pattern.exec(text))) {
    if (match.index > last) out.push(text.slice(last, match.index));
    const token = match[0];
    if (token.startsWith('**')) out.push(<strong key={key++}>{token.slice(2, -2)}</strong>);
    else if (token.startsWith('[')) {
      const [, label, href] = token.match(/^\[([^\]]+)\]\(([^)\s]+)\)$/) ?? [];
      const safe = /^(https?:\/\/|\/|mailto:|tel:)/.test(href ?? '') ? href : '#';
      out.push(
        <a key={key++} href={safe} {...(safe.startsWith('http') ? { target: '_blank', rel: 'noreferrer' } : {})}>
          {label}
        </a>,
      );
    } else out.push(<em key={key++}>{token.slice(1, -1)}</em>);
    last = match.index + token.length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}
