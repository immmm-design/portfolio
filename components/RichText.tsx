import { Fragment } from 'react';

/**
 * Renders a data string, turning **double-asterisk** spans into emphasized
 * text so the key figure in each bullet survives a quick skim.
 */
export default function RichText({ text }: { text: string }) {
  const parts = text.split('**');
  return (
    <>
      {parts.map((part, i) =>
        i % 2 === 1 ? (
          <strong key={i} className="font-semibold" style={{ color: 'var(--text-main)' }}>
            {part}
          </strong>
        ) : (
          <Fragment key={i}>{part}</Fragment>
        )
      )}
    </>
  );
}
