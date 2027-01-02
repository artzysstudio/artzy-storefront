export default function Image({ unoptimized: _unoptimized, fill, style, ...props }) {
  const position = fill ? { position: 'absolute', inset: 0, width: '100%', height: '100%' } : {};
  return <img loading="lazy" decoding="async" style={{ ...position, ...style }} {...props} />;
}
