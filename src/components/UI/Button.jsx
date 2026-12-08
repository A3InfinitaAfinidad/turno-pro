import { useState } from 'react'
import { THEME, buttonStyles } from '../ThemeStyles'

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  disabled = false,
  onMouseEnter,
  onMouseLeave,
  style,
  ...props
}) {
  const [isHovered, setIsHovered] = useState(false)

  const sizeStyle = {
    sm: { padding: '8px 16px', fontSize: '12px' },
    md: { padding: '12px 24px', fontSize: '14px' },
    lg: { padding: '14px 28px', fontSize: '16px' },
  }[size] || { padding: '12px 24px', fontSize: '14px' }

  const getVariantStyle = (v) => {
    const baseStyle = { ...buttonStyles.base }
    const variantStyle = buttonStyles[v] || buttonStyles.primary
    return { ...baseStyle, ...variantStyle }
  }

  const buttonStyle = {
    ...getVariantStyle(variant),
    ...sizeStyle,
    opacity: disabled ? 0.55 : 1,
    cursor: disabled ? 'not-allowed' : 'pointer',
    backgroundColor: isHovered && !disabled && variant === 'primary'
      ? THEME.colors.primaryHover
      : getVariantStyle(variant).backgroundColor,
    ...style,
  }

  return (
    <button
      disabled={disabled}
      style={buttonStyle}
      onMouseEnter={() => {
        setIsHovered(true)
        onMouseEnter?.()
      }}
      onMouseLeave={() => {
        setIsHovered(false)
        onMouseLeave?.()
      }}
      {...props}
    >
      {children}
    </button>
  )
}

export function IconButton({ icon: Icon, variant = 'ghost', style, ...props }) {
  const [isHovered, setIsHovered] = useState(false)

  const iconButtonStyle = {
    width: '40px',
    height: '40px',
    borderRadius: '4px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    transition: 'all 200ms ease-in-out',
    cursor: 'pointer',
    border: 'none',
    backgroundColor: isHovered && variant === 'ghost' ? 'rgba(248, 248, 248, 0.5)' : 'transparent',
    color: isHovered && variant === 'ghost' ? THEME.colors.textPrimary : THEME.colors.textSecondary,
    ...(variant === 'primary' && {
      backgroundColor: isHovered ? THEME.colors.primaryHover : THEME.colors.primary,
      color: 'white',
    }),
    ...style,
  }

  return (
    <button
      style={iconButtonStyle}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      {...props}
    >
      <Icon style={{ width: '20px', height: '20px' }} />
    </button>
  )
}
