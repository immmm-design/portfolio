import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { ImageResponse } from 'next/og';

export const alt = 'Ivan Makarenko, Technical Product Manager';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

const BG = '#0d0f12';
const SURFACE = '#14171c';
const BORDER = '#252a33';
const TEXT = '#eceef1';
const MUTED = '#9ba3af';
const GOLD = '#f2b544';

// Preview card for links pasted into LinkedIn, Slack, email or messages:
// the same monogram, photo, and availability as the site's hero.
export default async function OpengraphImage() {
  const photo = await readFile(join(process.cwd(), 'public/me-photo.jpg'));
  const photoSrc = `data:image/jpeg;base64,${photo.toString('base64')}`;

  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', background: BG, color: TEXT, padding: 56, gap: 56 }}>
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div
            style={{
              width: 64,
              height: 64,
              borderRadius: 16,
              background: GOLD,
              color: '#1a1206',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 28,
              fontWeight: 700,
            }}
          >
            IM
          </div>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <div style={{ fontSize: 84, fontWeight: 700, letterSpacing: -2, lineHeight: 1 }}>Ivan Makarenko</div>
            <div style={{ fontSize: 34, color: TEXT, marginTop: 22 }}>Technical Product Manager</div>
            <div style={{ fontSize: 26, color: MUTED, marginTop: 10 }}>Robotics, manufacturing, and AI-enabled products</div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                padding: '10px 20px',
                borderRadius: 999,
                background: SURFACE,
                border: `2px solid ${BORDER}`,
                fontSize: 22,
              }}
            >
              <div style={{ width: 12, height: 12, borderRadius: 999, background: '#3fb950' }} />
              Open to TPM roles from January 2027
            </div>
          </div>
        </div>
        <div style={{ width: 420, display: 'flex', borderRadius: 24, overflow: 'hidden', border: `2px solid ${BORDER}` }}>
          <img src={photoSrc} alt="" width={420} height={518} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 30%' }} />
        </div>
      </div>
    ),
    size
  );
}
