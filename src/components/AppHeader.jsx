import { useState } from "react"
import { AlertCircle, ChevronDown, Cloud, HardDrive, LoaderCircle, LogOut, RefreshCw, User } from "lucide-react"
import { THEME } from "./ThemeStyles"
import { formatLongDate } from "../utils/date"

export function AppHeader({ profile, storageMode, saveState, onRetrySave, onSignOut }) {
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false)
  const StorageIcon = storageMode === "supabase" ? Cloud : HardDrive
  const saveCopy = {
    idle: "Listo",
    pending: "Cambios pendientes",
    saving: "Guardando…",
    saved: "Guardado",
    error: "Error al guardar",
  }[saveState] || "Listo"
  const SaveIcon = saveState === "saving" ? LoaderCircle : saveState === "error" ? AlertCircle : saveState === "saved" ? Cloud : RefreshCw

  return (
    <header style={{
      marginInline: 'auto',
      display: 'flex',
      width: '100%',
      maxWidth: '80rem',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: '12px',
      paddingInline: '16px',
      paddingBottom: '12px',
      paddingTop: '16px',
    }}>
      <div style={{ minWidth: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div style={{
            display: 'grid',
            width: '40px',
            height: '40px',
            placeItems: 'center',
            flexShrink: 0,
            borderRadius: '8px',
            backgroundColor: THEME.colors.primary,
            color: 'white',
            boxShadow: THEME.shadows.xs,
          }}>
            <span style={{
              fontFamily: THEME.fonts.primary,
              fontSize: '18px',
              fontWeight: 600,
            }}>
              T
            </span>
          </div>
          <div style={{ minWidth: 0 }}>
            <p style={{
              fontSize: '18px',
              fontWeight: 600,
              lineHeight: '1.2',
              color: THEME.colors.textPrimary,
              margin: 0,
            }}>
              TurnoPro
            </p>
            <p style={{
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
              fontSize: '12px',
              color: THEME.colors.textSecondary,
              margin: 0,
            }}>
              {formatLongDate(new Date())}
            </p>
          </div>
        </div>
      </div>

      <div aria-live="polite" style={{ display: 'flex', alignItems: 'center', gap: '6px', color: saveState === 'error' ? THEME.colors.error : THEME.colors.textSecondary, fontSize: '12px' }}>
        <SaveIcon style={{ width: 14, height: 14, animation: saveState === 'saving' ? 'spin 1s linear infinite' : undefined }} />
        <span>{saveCopy}</span>
        {saveState === 'error' ? <button type="button" onClick={onRetrySave} style={{ border: `1px solid ${THEME.colors.error}`, borderRadius: 6, padding: '3px 6px', color: THEME.colors.error, background: 'transparent', fontSize: 11, fontWeight: 600 }}>Reintentar</button> : null}
      </div>

      <div style={{ position: 'relative' }}>
        <button
          type="button"
          onClick={() => setIsUserMenuOpen((open) => !open)}
          aria-expanded={isUserMenuOpen}
          aria-haspopup="menu"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            borderRadius: '8px',
            border: `1px solid ${THEME.colors.border}`,
            backgroundColor: `${THEME.colors.surface}CC`,
            paddingInline: '12px',
            paddingBlock: '8px',
            textAlign: 'right',
            boxShadow: THEME.shadows.xs,
            cursor: 'pointer',
          }}
        >
          <User style={{ width: '16px', height: '16px', flexShrink: 0, color: THEME.colors.primary }} />
          <div style={{ minWidth: 0 }}>
            <p style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontSize: '14px', fontWeight: 600, color: THEME.colors.textPrimary, margin: '0 0 2px 0' }}>
              {profile.name}
            </p>
            <p style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontSize: '12px', color: THEME.colors.textSecondary, margin: 0 }}>
              {profile.organization}
            </p>
          </div>
          <StorageIcon style={{ width: '16px', height: '16px', flexShrink: 0, color: THEME.colors.textSecondary }} aria-label={storageMode === "supabase" ? "Supabase" : "Local"} />
          <ChevronDown style={{ width: '14px', height: '14px', flexShrink: 0, color: THEME.colors.textSecondary }} aria-hidden="true" />
        </button>

        {isUserMenuOpen ? (
          <div role="menu" style={{ position: 'absolute', right: 0, top: 'calc(100% + 8px)', zIndex: 40, minWidth: 180, borderRadius: 8, border: `1px solid ${THEME.colors.border}`, backgroundColor: THEME.colors.surface, padding: 6, boxShadow: THEME.shadows.md }}>
            <button
              type="button"
              role="menuitem"
              onClick={onSignOut}
              style={{ display: 'flex', width: '100%', alignItems: 'center', gap: 8, border: 0, borderRadius: 6, background: 'transparent', padding: '9px 10px', color: THEME.colors.error, fontSize: 13, fontWeight: 600, cursor: 'pointer', textAlign: 'left' }}
            >
              <LogOut style={{ width: 16, height: 16 }} />
              Cerrar sesión
            </button>
          </div>
        ) : null}
      </div>
    </header>
  )
}
