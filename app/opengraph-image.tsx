import { ImageResponse } from 'next/og';

export const alt = 'Ivan Makarenko, Technical Product Manager';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

const PAPER = '#f3f5f7';
const INK = '#1c2228';
const INK_2 = '#4a5561';
const LINE = '#a3adb7';
const REDLINE = '#c8102e';

const cells = [
  { label: 'PARTS LIST, ITEM 1', value: '10 factories evaluated in China' },
  { label: 'PARTS LIST, ITEM 4', value: 'LLM app built and deployed' },
  { label: 'STATUS', value: 'Available January 2027', status: true },
];

// Preview card for links pasted into LinkedIn, Slack, email or messages,
// drawn as a sheet with a title block to match the site.
export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', background: PAPER, padding: 32 }}>
        <div
          style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            border: `3px solid ${INK}`,
            padding: '52px 56px 44px',
            color: INK,
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <div style={{ fontSize: 104, fontWeight: 800, lineHeight: 1, letterSpacing: -3 }}>
              Ivan Makarenko
            </div>
            <div style={{ fontSize: 36, color: INK_2, marginTop: 22, maxWidth: 900, lineHeight: 1.25 }}>
              Technical Product Manager for robotics, manufacturing, and AI-enabled products
            </div>
          </div>

          <div style={{ display: 'flex', border: `2px solid ${INK}`, background: LINE, gap: 2 }}>
            {cells.map((cell) => (
              <div
                key={cell.label}
                style={{
                  flex: 1,
                  display: 'flex',
                  flexDirection: 'column',
                  background: PAPER,
                  padding: '14px 18px',
                  border: cell.status ? `3px solid ${REDLINE}` : `3px solid ${PAPER}`,
                }}
              >
                <div style={{ fontSize: 16, letterSpacing: 1.5, color: INK_2 }}>{cell.label}</div>
                <div
                  style={{
                    fontSize: 26,
                    marginTop: 6,
                    fontWeight: cell.status ? 700 : 400,
                    color: cell.status ? REDLINE : INK,
                  }}
                >
                  {cell.value}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    ),
    size
  );
}
