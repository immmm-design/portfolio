import { ImageResponse } from 'next/og';

export const size = { width: 64, height: 64 };
export const contentType = 'image/png';

// Monogram favicon, so the browser tab reads as this site rather than the
// framework default.
export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#2563eb',
          borderRadius: 14,
          color: '#ffffff',
          fontSize: 32,
          fontWeight: 700,
          letterSpacing: -1,
        }}
      >
        IM
      </div>
    ),
    size
  );
}
