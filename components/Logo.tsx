/**
 * "IM" monogram: the initials set in the display serif on an accent tile.
 * The favicon (app/icon.tsx) draws the same mark.
 */
export default function Logo({ size = 36 }: { size?: number }) {
  return (
    <span
      aria-hidden
      className="inline-flex items-center justify-center rounded-[10px]"
      style={{
        width: size,
        height: size,
        background: 'var(--accent)',
        color: 'var(--accent-ink)',
        fontFamily: 'var(--font-display)',
        fontVariationSettings: "'opsz' 72",
        fontWeight: 600,
        fontSize: size * 0.46,
        letterSpacing: '-0.04em',
        lineHeight: 1,
      }}
    >
      IM
    </span>
  );
}
