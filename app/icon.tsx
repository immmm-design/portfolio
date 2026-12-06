import { ImageResponse } from 'next/og';

export const size = { width: 64, height: 64 };
export const contentType = 'image/png';

// Monogram favicon in the site's drawing style: graphite on drafting film,
// with a redline rule underneath.
export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#f3f5f7',
          border: '4px solid #1c2228',
          color: '#1c2228',
        }}
      >
        <div style={{ fontSize: 30, fontWeight: 800, letterSpacing: -1, lineHeight: 1 }}>IM</div>
        <div style={{ width: 30, height: 4, background: '#c8102e', marginTop: 4 }} />
      </div>
    ),
    size
  );
}
