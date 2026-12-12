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
