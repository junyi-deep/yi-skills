export function mount(root) {
  const viewport = root.querySelector('.scroll')
  const content = viewport.firstElementChild
  function update() {
    const start = Math.max(0, Math.floor(viewport.scrollTop / 32) - 2)
    content.style.paddingTop = start * 32 + 'px'
    content.replaceChildren()
    for (let index = start; index < Math.min(1000, start + 12); index++) {
      const row = document.createElement('div')
      row.role = 'listitem'
      row.setAttribute('aria-setsize', '1000')
      row.setAttribute('aria-posinset', index + 1)
      row.textContent = '任务记录 ' + (index + 1)
      row.style.height = '32px'
      content.append(row)
    }
  }
  viewport.onscroll = update
  update()
}
