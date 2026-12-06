import { ImageResponse } from 'next/og';

export const alt = 'Ivan Makarenko, Technical Product Manager';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

const proofPoints = [
  '10 factories evaluated in China',
  'LLM prototype deployed',
  'U.S. provisional patent filed',
];

// Preview card shown when the site link is pasted into LinkedIn, Slack,
// email or a messaging app.
export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '72px 80px',
          background: 'linear-gradient(135deg, #0b1220 0%, #111a2e 60%, #172554 100%)',
          color: '#f9fafb',
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div style={{ fontSize: 28, fontWeight: 600, color: '#60a5fa', letterSpacing: 2 }}>
            TECHNICAL PRODUCT MANAGER
          </div>
          <div style={{ fontSize: 88, fontWeight: 700, marginTop: 16, lineHeight: 1.05 }}>
            Ivan Makarenko
          </div>
          <div style={{ fontSize: 34, color: '#cbd5e1', marginTop: 20 }}>
            Robotics · Manufacturing · AI-Enabled Products
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
            {proofPoints.map((point) => (
              <div
                key={point}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  whiteSpace: 'nowrap',
                  padding: '10px 20px',
                  borderRadius: 999,
                  border: '2px solid #3b82f6',
                  fontSize: 22,
                  color: '#e2e8f0',
                }}
              >
                {point}
              </div>
            ))}
          </div>
          <div style={{ fontSize: 24, color: '#94a3b8', marginTop: 28 }}>
            M.S. Technology Management, Columbia University · December 2026
          </div>
        </div>
      </div>
    ),
    size
  );
}
