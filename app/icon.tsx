import { ImageResponse } from 'next/og';

export const size = { width: 64, height: 64 };
export const contentType = 'image/png';

// The site's monogram: dark initials on the light blue tile.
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
          background: '#8cc8ff',
          borderRadius: 16,
          color: '#08203a',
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
