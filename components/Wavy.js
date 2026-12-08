// Caveat text that rides a slow swell, word by word (same motion as "Find your flow"). Whole words,
// not letters: splitting the handwriting font per letter breaks its joins in Safari.
// Server-safe: the split happens at render, so React owns every span.
export default function Wavy({ children, as: Tag = 'span', className = '', ...rest }) {
  if (typeof children !== 'string') return <Tag className={className} {...rest}>{children}</Tag>;
  let i = 0;
  const words = children.split(/(\s+)/);
  return (
    <Tag className={`wavy ${className}`} aria-label={children} {...rest}>
      {words.map((w, k) => (/^\s+$/.test(w) ? ' ' : (
        <span className="wv" key={k} aria-hidden="true">
          <span style={{ '--i': (i += w.length) - w.length }}>{w}</span>
        </span>
      )))}
    </Tag>
  );
}
