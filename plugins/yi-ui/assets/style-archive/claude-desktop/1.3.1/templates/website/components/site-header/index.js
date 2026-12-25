const systemTheme = matchMedia('(prefers-color-scheme: dark)');
function applyPreferences() {
  let settings = {};
  try { settings = JSON.parse(localStorage.getItem('yi-ui-playground')) ?? {}; } catch {}
  const dark = settings.theme === 'dark' || (settings.theme !== 'light' && systemTheme.matches);
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  document.documentElement.dataset.motion = settings.motion ?? 'system';
}
applyPreferences();
systemTheme.addEventListener('change', applyPreferences);

class SiteHeader extends HTMLElement {
  connectedCallback() {
    if (this.firstElementChild) return;
    const current = this.getAttribute('current');
    const nav = document.createElement('nav');
    nav.setAttribute('aria-label', '站点导航');
    for (const [id, label] of [['home', '拾页'], ['guide', '使用指南']]) {
      const link = document.createElement('a');
      link.href = '../' + id + '/';
      link.textContent = label;
      if (id === current) link.setAttribute('aria-current', 'page');
      nav.append(link);
    }
    this.append(nav);
  }
}
if (!customElements.get('site-header')) customElements.define('site-header', SiteHeader);
