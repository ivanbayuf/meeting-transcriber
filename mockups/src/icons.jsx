// SF Symbol stand-ins, drawn at the point size the app uses (font size ≈ glyph box).
const S = ({ size, children, style, vb = 24 }) => (
  <svg width={size} height={size} viewBox={`0 0 ${vb} ${vb}`} style={{ display: 'block', overflow: 'visible', ...style }}>
    {children}
  </svg>
)

export const MicFill = ({ size = 12, color = '#fff' }) => (
  <S size={size * 1.15}>
    <rect x="8" y="1.5" width="8" height="13" rx="4" fill={color} />
    <path d="M4.5 11v.5a7.5 7.5 0 0 0 15 0V11M12 19v3.2M8.5 22.5h7" fill="none" stroke={color} strokeWidth="2.4" strokeLinecap="round" />
  </S>
)

export const ChevronDown = ({ size = 11, color = 'rgba(255,255,255,.55)', weight = 2.6 }) => (
  <S size={size}>
    <path d="M4 8.5l8 8 8-8" fill="none" stroke={color} strokeWidth={weight * 1.25} strokeLinecap="round" strokeLinejoin="round" />
  </S>
)

export const Sparkle = ({ size = 11, color }) => (
  <S size={size * 1.1}>
    <path d="M12 1.5c.6 5.6 4.9 9.9 10.5 10.5-5.6.6-9.9 4.9-10.5 10.5C11.4 16.9 7.1 12.6 1.5 12 7.1 11.4 11.4 7.1 12 1.5z" fill={color} />
  </S>
)

export const DocText = ({ size = 11, color }) => (
  <S size={size * 1.1}>
    <path d="M6 2h8l5 5v13a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2z" fill="none" stroke={color} strokeWidth="1.9" strokeLinejoin="round" />
    <path d="M8 12h8M8 16h8M8 8h4" stroke={color} strokeWidth="1.9" strokeLinecap="round" />
  </S>
)

export const ClockArrow = ({ size = 11, color }) => (
  <S size={size * 1.1}>
    <path d="M4.2 13.2A8 8 0 1 0 6 6.3" fill="none" stroke={color} strokeWidth="1.9" strokeLinecap="round" />
    <path d="M2.5 5.2 6.4 6.6 7.4 2.6" fill="none" stroke={color} strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M12 8v5l3 2" fill="none" stroke={color} strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
  </S>
)

export const NSquare = ({ size = 13, color }) => (
  <S size={size * 1.1}>
    <rect x="2.5" y="2.5" width="19" height="19" rx="4.5" fill="none" stroke={color} strokeWidth="1.7" />
    <path d="M8.5 16.5v-9l7 9v-9" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
  </S>
)

export const DocRichtext = ({ size = 13, color }) => (
  <S size={size * 1.1}>
    <path d="M6 2h8l5 5v13a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2z" fill="none" stroke={color} strokeWidth="1.7" strokeLinejoin="round" />
    <path d="M7.5 17.5l3-3.5 2.2 2.4 1.6-1.6 2.2 2.7z" fill={color} />
    <circle cx="9.5" cy="10" r="1.4" fill={color} />
  </S>
)

export const DocOnClipboard = ({ size = 13, color }) => (
  <S size={size * 1.1}>
    <rect x="4" y="4" width="16" height="18" rx="2.5" fill="none" stroke={color} strokeWidth="1.7" />
    <rect x="8.5" y="2" width="7" height="4" rx="1.4" fill="#000" stroke={color} strokeWidth="1.7" />
    <path d="M8 11.5h8M8 15.5h6" stroke={color} strokeWidth="1.7" strokeLinecap="round" />
  </S>
)

export const ArrowUp = ({ size = 11, color }) => (
  <S size={size}>
    <path d="M12 20V4.5M5.5 11 12 4.5l6.5 6.5" fill="none" stroke={color} strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" />
  </S>
)

export const ArrowUpRight = ({ size = 10, color }) => (
  <S size={size}>
    <path d="M6 18 18 6M8.5 6H18v9.5" fill="none" stroke={color} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
  </S>
)

export const CheckCircleFill = ({ size = 14, color = '#30D158' }) => (
  <S size={size * 1.05}>
    <circle cx="12" cy="12" r="11" fill={color} />
    <path d="M7 12.4l3.2 3.2L17 8.8" fill="none" stroke="#000" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
  </S>
)

/** NSProgressIndicator spinner: 12 spokes, stepping round at ~1 turn/s. */
export const Spinner = ({ size = 16, t = 0, color = '#fff' }) => {
  const step = Math.floor(t * 12) % 12
  return (
    <S size={size} vb={32}>
      {Array.from({ length: 12 }, (_, i) => {
        const age = (step - i + 12) % 12
        return (
          <rect key={i} x="14.6" y="2" width="2.8" height="8.5" rx="1.4" fill={color}
            opacity={Math.max(0.18, 1 - age / 11)} transform={`rotate(${i * 30} 16 16)`} />
        )
      })}
    </S>
  )
}

/** The app's own menu-bar glyph (MenuBarIcon.swift), as a template image. */
export const MenuBarGlyph = ({ color = '#000' }) => (
  <svg width="18" height="18" viewBox="0 0 32 32" style={{ display: 'block' }}>
    <g fill="none" stroke={color} strokeWidth={1.4 * 32 / 18} strokeLinecap="round" strokeLinejoin="round" transform="translate(0,-0.9)">
      <rect x="11" y="4" width="10" height="16" rx="5" />
      <path d="M7.5 15v1a8.5 8.5 0 0 0 17 0v-1M16 24.5v4M12 28.5h8" />
    </g>
    <circle cx="24.5" cy="5.1" r="2.5" fill={color} />
  </svg>
)
