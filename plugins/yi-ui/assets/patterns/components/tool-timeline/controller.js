export function mount(root) {
  const retry = root.querySelector('button')
  retry.onclick = () => {
    if (retry.ariaDisabled === 'true') return
    retry.ariaDisabled = 'true'
    const icon = root.querySelector('svg')
    icon.querySelector('use').setAttribute('href', '#loading')
    icon.classList.add('pending')
    const status = root.querySelector('[role=status]')
    status.textContent = '正在截图'
    setTimeout(() => {
      status.textContent = '截图完成'
      icon.classList.remove('pending')
      icon.querySelector('use').setAttribute('href', '#check')
      if (retry === document.activeElement) {
        status.tabIndex = -1
        status.focus()
      }
      retry.hidden = true
    }, 700)
  }
}
