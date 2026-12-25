export function mount(root) {
  const button = root.querySelector('button')
  button.onclick = () => {
    if (button.ariaBusy === 'true') return
    button.ariaBusy = button.ariaDisabled = 'true'
    const icon = button.querySelector('svg')
    icon.classList.add('pending')
    icon.querySelector('use').setAttribute('href', '#loading')
    button.dataset.tip = '正在保存，请稍候'
    const fail = root.querySelector('input').checked
    const output = root.querySelector('output')
    output.value = '正在保存…'
    setTimeout(() => {
      icon.classList.remove('pending')
      icon.querySelector('use').setAttribute('href', fail ? '#warning' : '#check')
      button.dataset.tip = fail ? '保存失败，点击重试' : '已保存，可再次保存当前参数'
      output.value = fail ? '保存失败，请关闭模拟失败后重试' : '已保存偏好'
      button.ariaBusy = button.ariaDisabled = 'false'
    }, 850)
  }
}
