const settingsKey = 'yi-ui-zhi-yu-settings';
export const historyKey = 'yi-ui-zhi-yu-history';

export function readLocal(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; }
  catch { return fallback; }
}

export function writeLocal(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); return true; }
  catch { return false; }
}

export function getPreferences() {
  return { theme: 'system', motion: 'system', ...readLocal(settingsKey, {}) };
}

export function savePreferences(next) {
  return writeLocal(settingsKey, next);
}

export function applyPreferences() {
  const { theme, motion } = getPreferences();
  const dark = theme === 'dark' || (theme === 'system' && matchMedia('(prefers-color-scheme: dark)').matches);
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  document.documentElement.dataset.motion = motion === 'reduce' ? 'reduce' : 'system';
}
