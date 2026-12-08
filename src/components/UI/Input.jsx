import { THEME } from '../ThemeStyles'
import { formatTime12 } from '../../utils/date'

export function Input({
  label,
  error,
  icon: Icon,
  ...props
}) {
  const isTime = props.type === 'time'
  const value = isTime ? formatTime12(props.value) : props.value

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
      {label && (
        <label style={{
          display: 'block',
          fontSize: '14px',
          fontFamily: THEME.fonts.data,
          fontWeight: 500,
          color: THEME.colors.textSecondary,
        }}>
          {label}
        </label>
      )}
      <div style={{ position: 'relative' }}>
        {Icon && (
          <Icon style={{
            position: 'absolute',
            left: '16px',
            top: '50%',
            transform: 'translateY(-50%)',
            width: '16px',
            height: '16px',
            color: THEME.colors.textSecondary,
          }} />
        )}
        <input
          type={isTime ? 'text' : props.type}
          value={value}
          onChange={props.onChange}
          style={{
            width: '100%',
            paddingInline: Icon ? '40px' : '16px',
            paddingBlock: '12px',
            borderRadius: '4px',
            border: error ? `1px solid ${THEME.colors.warning}` : `1px solid ${THEME.colors.border}`,
            backgroundColor: THEME.colors.surfaceLight,
            fontFamily: THEME.fonts.data,
            fontSize: '16px',
            color: THEME.colors.textPrimary,
            outline: 'none',
            transition: 'all 200ms ease-in-out',
          }}
          {...(isTime ? {} : props)}
        />
      </div>
      {error && (
        <p style={{
          fontSize: '14px',
          fontFamily: THEME.fonts.data,
          color: THEME.colors.warning,
          margin: 0,
        }}>
          {error}
        </p>
      )}
    </div>
  )
}

export function Select({
  label,
  options,
  error,
  icon: Icon,
  ...props
}) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
      {label && (
        <label style={{
          display: 'block',
          fontSize: '14px',
          fontFamily: THEME.fonts.data,
          fontWeight: 500,
          color: THEME.colors.textSecondary,
        }}>
          {label}
        </label>
      )}
      <div style={{ position: 'relative' }}>
        {Icon && (
          <Icon style={{
            position: 'absolute',
            left: '16px',
            top: '50%',
            transform: 'translateY(-50%)',
            width: '16px',
            height: '16px',
            color: THEME.colors.textSecondary,
            pointerEvents: 'none',
          }} />
        )}
        <select
          style={{
            width: '100%',
            paddingInline: Icon ? '40px' : '16px',
            paddingBlock: '12px',
            borderRadius: '4px',
            border: error ? `1px solid ${THEME.colors.warning}` : `1px solid ${THEME.colors.border}`,
            backgroundColor: THEME.colors.surfaceLight,
            fontFamily: THEME.fonts.data,
            fontSize: '16px',
            color: THEME.colors.textPrimary,
            outline: 'none',
            transition: 'all 200ms ease-in-out',
            appearance: 'none',
          }}
          {...props}
        >
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <div style={{
          position: 'absolute',
          right: '16px',
          top: '50%',
          transform: 'translateY(-50%)',
          pointerEvents: 'none',
        }}>
          <svg style={{
            width: '16px',
            height: '16px',
            color: THEME.colors.textSecondary,
          }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
          </svg>
        </div>
      </div>
      {error && (
        <p style={{
          fontSize: '14px',
          fontFamily: THEME.fonts.data,
          color: THEME.colors.warning,
          margin: 0,
        }}>
          {error}
        </p>
      )}
    </div>
  )
}

export function Textarea({
  label,
  error,
  ...props
}) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
      {label && (
        <label style={{
          display: 'block',
          fontSize: '14px',
          fontFamily: THEME.fonts.data,
          fontWeight: 500,
          color: THEME.colors.textSecondary,
        }}>
          {label}
        </label>
      )}
      <textarea
        style={{
          width: '100%',
          paddingInline: '16px',
          paddingBlock: '12px',
          borderRadius: '4px',
          border: error ? `1px solid ${THEME.colors.warning}` : `1px solid ${THEME.colors.border}`,
          backgroundColor: THEME.colors.surfaceLight,
          fontFamily: THEME.fonts.data,
          fontSize: '16px',
          color: THEME.colors.textPrimary,
          outline: 'none',
          transition: 'all 200ms ease-in-out',
          resize: 'none',
        }}
        {...props}
      />
      {error && (
        <p style={{
          fontSize: '14px',
          fontFamily: THEME.fonts.data,
          color: THEME.colors.warning,
          margin: 0,
        }}>
          {error}
        </p>
      )}
    </div>
  )
}
