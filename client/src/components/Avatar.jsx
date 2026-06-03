import React from 'react'

const COLOR_MAP = {
  purple: 'linear-gradient(135deg, #6c63ff, #e879a8)',
  teal: 'linear-gradient(135deg, #2dd4b0, #6c63ff)',
  coral: 'linear-gradient(135deg, #ff6b72, #f5c542)',
  pink: 'linear-gradient(135deg, #e879a8, #ff6b72)',
  green: 'linear-gradient(135deg, #4ade80, #2dd4b0)',
  gold: 'linear-gradient(135deg, #f5c542, #ff6b72)',
}

const SIZE_MAP = {
  xs: { width: 24, height: 24, fontSize: 9 },
  sm: { width: 28, height: 28, fontSize: 10 },
  md: { width: 34, height: 34, fontSize: 13 },
  lg: { width: 48, height: 48, fontSize: 17 },
  xl: { width: 72, height: 72, fontSize: 26 },
}

export default function Avatar({ initials = '?', color = 'purple', size = 'md', style = {} }) {
  const { width, height, fontSize } = SIZE_MAP[size] || SIZE_MAP.md
  const bg = COLOR_MAP[color] || COLOR_MAP.purple

  return (
    <div
      style={{
        width,
        height,
        borderRadius: '50%',
        background: bg,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontFamily: 'var(--font-head)',
        fontWeight: 700,
        fontSize,
        color: '#fff',
        flexShrink: 0,
        userSelect: 'none',
        ...style,
      }}
    >
      {initials}
    </div>
  )
}
