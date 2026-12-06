import { ImageResponse } from 'next/og';

export const size = { width: 64, height: 64 };
export const contentType = 'image/png';

// The site's monogram: dark initials on the gold tile.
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
          background: '#f2b544',
          borderRadius: 16,
          color: '#1a1206',
          fontSize: 30,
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
