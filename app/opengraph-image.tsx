import { ImageResponse } from 'next/og';

export const alt = 'SLbooking Sri Lanka local marketplace';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          padding: '72px 84px',
          color: 'white',
          background: 'linear-gradient(135deg, #052e2b 0%, #065f46 58%, #10b981 100%)',
          fontFamily: 'Arial, sans-serif',
        }}
      >
        <div style={{ display: 'flex', fontSize: 30, fontWeight: 700, color: '#a7f3d0' }}>
          SRI LANKA'S LOCAL MARKETPLACE
        </div>
        <div
          style={{
            display: 'flex',
            marginTop: 20,
            fontSize: 92,
            fontWeight: 900,
            letterSpacing: '-4px',
          }}
        >
          SLbooking
        </div>
        <div style={{ display: 'flex', marginTop: 22, fontSize: 38, color: '#ecfdf5' }}>
          Repair · Lifestyle · Businesses · Land
        </div>
        <div style={{ display: 'flex', marginTop: 54, fontSize: 27, color: '#d1fae5' }}>
          Explore local listings across Sri Lanka
        </div>
      </div>
    ),
    size,
  );
}
