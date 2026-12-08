import { THEME } from '../ThemeStyles'

export function Card({ children, variant = 'default', hover = true, style, ...props }) {
  const variantStyles = {
    default: {
      backgroundColor: THEME.colors.surface,
      borderRadius: '8px',
      border: 'none',
      boxShadow: THEME.shadows.xs,
    },
    featured: {
      backgroundColor: THEME.colors.surface,
      borderRadius: '8px',
      border: `2px solid ${THEME.colors.primary}`,
      boxShadow: THEME.shadows.sm,
      position: 'relative',
    },
    alert: {
      backgroundColor: THEME.colors.surface,
      borderRadius: '8px',
      border: `2px solid ${THEME.colors.warning}`,
      boxShadow: THEME.shadows.sm,
      position: 'relative',
    },
    subtle: {
      backgroundColor: THEME.colors.surfaceLight,
      borderRadius: '8px',
      border: `1px solid ${THEME.colors.border}`,
      boxShadow: 'none',
    },
  }

  return (
    <div
      style={{
        padding: '20px',
        transition: 'all 200ms ease-in-out',
        ...(hover && { cursor: 'pointer', transform: 'scale(1.01)' }),
        ...variantStyles[variant],
        ...style,
      }}
      {...props}
    >
      {children}
    </div>
  )
}

export function CardHeader({ children, icon: Icon, style }) {
  return (
    <div style={{
      display: 'flex',
      alignItems: 'flex-start',
      justifyContent: 'space-between',
      marginBottom: '16px',
      ...style,
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        {Icon && <Icon style={{
          width: '20px',
          height: '20px',
          color: THEME.colors.primary,
        }} />}
        <h3 style={{
          fontFamily: THEME.fonts.primary,
          fontWeight: 600,
          fontSize: '18px',
          color: THEME.colors.textPrimary,
          margin: 0,
        }}>
          {children}
        </h3>
      </div>
    </div>
  )
}

export function CardContent({ children, style }) {
  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      gap: '8px',
      ...style,
    }}>
      {children}
    </div>
  )
}

export function CardStat({ label, value, unit = '', icon: Icon, color = 'primary' }) {
  const colorMap = {
    primary: THEME.colors.primary,
    warning: THEME.colors.warning,
    success: THEME.colors.accent,
    neutral: THEME.colors.textSecondary,
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        {Icon && <Icon style={{
          width: '16px',
          height: '16px',
          color: colorMap[color],
        }} />}
        <span style={{
          fontSize: '12px',
          fontFamily: THEME.fonts.data,
          fontWeight: 500,
          color: THEME.colors.textSecondary,
        }}>
          {label}
        </span>
      </div>
      <p style={{
        fontSize: '32px',
        fontFamily: THEME.fonts.primary,
        fontWeight: 700,
        color: THEME.colors.textPrimary,
        margin: 0,
      }}>
        {value}
        {unit && <span style={{
          fontSize: '18px',
          color: THEME.colors.textSecondary,
          marginLeft: '8px',
        }}>
          {unit}
        </span>}
      </p>
    </div>
  )
}
