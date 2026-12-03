import { Fragment } from 'react';

/** Wraps each word so headings can rise into view word by word on scroll. */
export function SplitWords({ text }) {
  const words = text.split(' ');
  return words.map((word, index) => (
    <Fragment key={`${word}-${index}`}>
      <span className="word">
        <span className="word-inner">{word}</span>
      </span>
      {index < words.length - 1 ? ' ' : null}
    </Fragment>
  ));
}

/** Reusable editorial heading block: numbered eyebrow, large H2 and optional lead text. */
export default function SectionHeader({ eyebrow, title, id, index, children }) {
  return (
    <header className="section-head">
      {eyebrow && (
        <p className="eyebrow reveal">
          {index && <span className="eyebrow-num">{index}</span>}
          {eyebrow}
        </p>
      )}
      <h2 className="h2 split" id={id}>
        <SplitWords text={title} />
      </h2>
      {children && <p className="lead reveal">{children}</p>}
    </header>
  );
}
