import { Cloud, HardDrive, User } from "lucide-react"
import { formatLongDate } from "../utils/date"

export function AppHeader({ profile, storageMode }) {
  const StorageIcon = storageMode === "firebase" ? Cloud : HardDrive

  return (
    <header className="mx-auto flex w-full max-w-5xl items-center justify-between gap-3 px-4 pb-3 pt-4 sm:px-6 lg:px-8">
      <div className="min-w-0">
        <div className="flex items-center gap-2">
          <div className="grid size-10 shrink-0 place-items-center rounded-lg bg-[var(--color-rose)] text-white shadow-sm">
            <span className="font-serif text-lg font-semibold">T</span>
          </div>
          <div className="min-w-0">
            <p className="text-lg font-semibold leading-tight text-[var(--color-ink)]">
              TurnoPro
            </p>
            <p className="truncate text-xs text-[var(--color-muted)]">
              {formatLongDate(new Date())}
            </p>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2 rounded-lg border border-[var(--color-line)] bg-white/80 px-3 py-2 text-right shadow-sm">
        <User className="size-4 shrink-0 text-[var(--color-rose)]" />
        <div className="hidden min-w-0 sm:block">
          <p className="truncate text-sm font-semibold text-[var(--color-ink)]">
            {profile.name}
          </p>
          <p className="truncate text-xs text-[var(--color-muted)]">{profile.organization}</p>
        </div>
        <StorageIcon
          className="size-4 shrink-0 text-[var(--color-sage)]"
          aria-label={storageMode === "firebase" ? "Firebase" : "Local"}
        />
      </div>
    </header>
  )
}
