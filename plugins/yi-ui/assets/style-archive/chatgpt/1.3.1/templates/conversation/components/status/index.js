const icons = new URL('../../icons.svg', import.meta.url);
const namespace = 'http://www.w3.org/2000/svg';
const symbols = { loading: 'loading', success: 'check', stopped: 'stop', error: 'warning', changed: 'sliders' };

export function mountStatus(region) {
  const icon = document.createElementNS(namespace, 'svg');
  const use = document.createElementNS(namespace, 'use');
  const label = document.createElement('span');
  icon.classList.add('icon', 'state-icon');
  icon.setAttribute('aria-hidden', 'true');
  icon.append(use);
  region.append(icon, label);
  return (state = '', message = '') => {
    if (state) {
      use.setAttribute('href', `${icons.href}#${symbols[state]}`);
      region.dataset.state = state;
      region.title = message;
    } else {
      delete region.dataset.state;
      region.removeAttribute('title');
    }
    label.textContent = message;
  };
}
