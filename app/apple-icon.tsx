import { ImageResponse } from 'next/og'

export const size = { width: 180, height: 180 }
export const contentType = 'image/png'

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          background: '#1e5c35',
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          borderRadius: '50%',
        }}
      >
        <span
          style={{
            color: '#ffffff',
            fontSize: 72,
            fontWeight: 900,
            letterSpacing: '-3px',
            fontFamily: 'Georgia, serif',
          }}
        >
          SL
        </span>
      </div>
    ),
    { ...size },
  )
}
