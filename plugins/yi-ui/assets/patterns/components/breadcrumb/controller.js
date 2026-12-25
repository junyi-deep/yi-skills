export function mount(root) {
  const nav = root.querySelector('nav')
  nav.onclick = (event) => {
    if (!event.target.matches('button')) return
    nav.querySelector('[aria-current]')?.removeAttribute('aria-current')
    event.target.setAttribute('aria-current', 'page')
    root.querySelector('output').value = '正在查看' + event.target.textContent
  }
}
