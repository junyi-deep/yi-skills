export function mount(root) {
  const content = root.querySelector('p')
  const button = root.querySelector('button')
  button.onclick = () => {
    button.disabled = true
    content.style.background = 'var(--yi-rail)'
    content.textContent = '读取中…'
    content.ariaBusy = 'true'
    setTimeout(() => {
      content.textContent = '已读取 42 份项目记录'
      content.ariaBusy = 'false'
      content.style.background = ''
      button.disabled = false
    }, 850)
  }
}
