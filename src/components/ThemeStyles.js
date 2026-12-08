// Colores y estilos globales - fuente única de verdad
export const THEME = {
  colors: {
    primary: '#0476D9',
    primaryHover: '#328BD9',
    accent: '#22B7F2',
    warning: '#F27405',
    surface: '#FFFFFF',
    surfaceLight: '#F2F2F2',
    textPrimary: '#1A1A1A',
    textSecondary: '#6B7280',
    border: '#E5E7EB',
    error: '#EF4444',
  },
  shadows: {
    xs: '0 2px 8px rgba(0, 0, 0, 0.08)',
    sm: '0 4px 12px rgba(4, 118, 217, 0.2)',
    md: '0 8px 16px rgba(0, 0, 0, 0.12)',
    soft: '0 2px 8px rgba(0, 0, 0, 0.06)',
  },
  fonts: {
    primary: "'Poppins', sans-serif",
    data: "'Inter', sans-serif",
  },
}

export const buttonStyles = {
  base: {
    fontFamily: THEME.fonts.primary,
    fontWeight: 600,
    borderRadius: '8px',
    cursor: 'pointer',
    transition: 'all 200ms ease-in-out',
    border: 'none',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
  },
  primary: {
    backgroundColor: THEME.colors.primary,
    color: 'white',
    padding: '12px 24px',
    fontSize: '14px',
  },
  secondary: {
    backgroundColor: THEME.colors.surfaceLight,
    color: THEME.colors.textPrimary,
    border: `1px solid ${THEME.colors.border}`,
    padding: '12px 24px',
    fontSize: '14px',
  },
  ghost: {
    backgroundColor: 'transparent',
    color: THEME.colors.primary,
    border: `1px solid ${THEME.colors.primary}`,
    padding: '12px 24px',
    fontSize: '14px',
  },
  danger: {
    backgroundColor: THEME.colors.error,
    color: 'white',
    padding: '12px 24px',
    fontSize: '14px',
  },
}

export const cardStyles = {
  base: {
    backgroundColor: THEME.colors.surface,
    borderRadius: '8px',
    border: `1px solid ${THEME.colors.border}`,
    boxShadow: THEME.shadows.soft,
    padding: '16px',
  },
}

export const badgeStyles = {
  base: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '4px',
    borderRadius: '12px',
    padding: '4px 8px',
    fontSize: '12px',
    fontWeight: 500,
  },
}
