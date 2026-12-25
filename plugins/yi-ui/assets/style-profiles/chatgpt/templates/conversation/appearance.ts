import { readLocal, saveLocal } from './workspace'
const key = 'yi-ui-zhi-yu-settings'
export const themes = [
  { value: 'system', label: '跟随系统' },
  { value: 'light', label: '浅色' },
  { value: 'dark', label: '深色' },
]
export const motions = [
  { value: 'system', label: '跟随系统' },
  { value: 'reduce', label: '减少动效' },
]
export const models = [
  { value: 'auto', label: '自动' },
  { value: 'instant', label: '快速回答' },
  { value: 'think', label: '深度思考' },
]
export type Appearance = { theme: string; motion: string; reduce: boolean }
export function appearance() {
  const stored = readLocal(key)
  const selected =
    (typeof document !== 'undefined' && document.documentElement.dataset.previewTheme) || stored?.theme
  const theme = ['dark', 'light'].includes(selected) ? selected : 'system'
  const motion = stored?.motion === 'reduce' ? 'reduce' : 'system'
  return {
    theme,
    motion,
    reduce:
      motion === 'reduce' ||
      (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches),
  }
}
export function saveAppearance(settings: Appearance) {
  if (!saveLocal(key, { theme: settings.theme, motion: settings.motion })) return false
  delete document.documentElement.dataset.previewTheme
  return true
}
export function observeAppearance(update: (value: Appearance) => void) {
  const dark = matchMedia('(prefers-color-scheme: dark)')
  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  const apply = () => {
    const settings = appearance()
    document.documentElement.dataset.theme =
      settings.theme === 'system' ? (dark.matches ? 'dark' : 'light') : settings.theme
    document.documentElement.dataset.motion = settings.motion
    update(settings)
  }
  const abort = new AbortController()
  dark.addEventListener('change', apply, { signal: abort.signal })
  motion.addEventListener('change', apply, { signal: abort.signal })
  window.addEventListener('storage', apply, { signal: abort.signal })
  window.addEventListener('yi-appearance', apply, { signal: abort.signal })
  apply()
  return () => abort.abort()
}
export type Option = { label: string; value: string; group?: string }
export function options(items: Option[]) {
  return [...new Set(items.map((x) => x.group))].map((group) => ({
    group,
    items: items.filter((x) => x.group === group),
  }))
}
export const iconButton =
  'inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-foreground transition-colors hover:bg-accent dark:hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none disabled:opacity-40'
export const railItem =
  'flex h-8 w-full min-w-0 items-center justify-start gap-2.5 rounded-[9px] px-2 text-[13px] font-normal text-foreground hover:bg-accent dark:hover:bg-accent active:bg-[var(--yi-accent-soft)]'
export const itemClass =
  'min-h-8 cursor-pointer rounded-lg gap-2 px-2 text-[13px] data-highlighted:bg-accent data-[highlighted]:bg-accent'
export const menuPanel =
  'min-w-44 max-w-[calc(100vw-18px)] rounded-[14px] bg-popover/97 p-1.5 text-popover-foreground shadow-[var(--yi-shadow-float)] ring-1 ring-foreground/10 backdrop-blur-xl'
export const curve = (reduce: boolean, duration = 0.17) => ({
  duration: reduce ? 0 : duration,
  ease: [0.23, 1, 0.32, 1] as [number, number, number, number],
})
export function focusInput() {
  requestAnimationFrame(() => document.getElementById('chat-prompt')?.focus())
}
