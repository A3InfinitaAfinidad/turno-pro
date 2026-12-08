import { THEME } from '../ThemeStyles'

export function Badge({ children, variant = 'default', size = 'md', style }) {
  const variantStyles = {
    default: {
      backgroundColor: THEME.colors.accent,
      color: 'white',
    },
    warning: {
      backgroundColor: THEME.colors.warning,
      color: 'white',
    },
    success: {
      backgroundColor: THEME.colors.accent,
      color: 'white',
    },
    danger: {
      backgroundColor: THEME.colors.error,
      color: 'white',
    },
    neutral: {
      backgroundColor: THEME.colors.surfaceLight,
      color: THEME.colors.textSecondary,
    },
  }

  const sizeStyles = {
    sm: {
      paddingInline: '8px',
      paddingBlock: '4px',
      fontSize: '12px',
    },
    md: {
      paddingInline: '12px',
      paddingBlock: '6px',
      fontSize: '14px',
    },
    lg: {
      paddingInline: '16px',
      paddingBlock: '8px',
      fontSize: '16px',
    },
  }

  return (
    <span style={{
      display: 'inline-flex',
      alignItems: 'center',
      borderRadius: '12px',
      fontFamily: THEME.fonts.primary,
      fontWeight: 500,
      ...variantStyles[variant],
      ...sizeStyles[size],
      ...style,
    }}>
      {children}
    </span>
  )
}

export function StatusBadge({ status }) {
  const statusConfig = {
    active: { variant: 'success', label: 'Activo' },
    upcoming: { variant: 'warning', label: 'Próximo' },
    completed: { variant: 'neutral', label: 'Completado' },
    vacation: { variant: 'warning', label: 'Vacaciones' },
    free: { variant: 'success', label: 'Libre' },
  }

  const config = statusConfig[status] || statusConfig.neutral

  return <Badge variant={config.variant}>{config.label}</Badge>
}
