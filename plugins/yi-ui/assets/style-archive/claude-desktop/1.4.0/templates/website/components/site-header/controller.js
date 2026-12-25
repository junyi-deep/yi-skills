export function mount() {
  const systemTheme = matchMedia('(prefers-color-scheme: dark)')
  function applyPreferences() {
    let settings = {}
    try {
      settings = JSON.parse(localStorage.getItem('yi-ui-playground')) ?? {}
    } catch {}
    if (document.documentElement.dataset.previewTheme)
      settings.theme = document.documentElement.dataset.previewTheme
    const dark = settings.theme === 'dark' || (settings.theme !== 'light' && systemTheme.matches)
    document.documentElement.dataset.theme = dark ? 'dark' : 'light'
    document.documentElement.dataset.motion = settings.motion ?? 'system'
  }
  applyPreferences()
  systemTheme.addEventListener('change', applyPreferences)
  return () => systemTheme.removeEventListener('change', applyPreferences)
}
