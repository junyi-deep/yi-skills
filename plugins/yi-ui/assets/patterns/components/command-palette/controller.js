export function mount(root) {
  const dialog = root.querySelector('dialog')
  const search = dialog.querySelector('input')
  const actions = [...dialog.querySelectorAll('button')].filter((button) => button.value)
  root.querySelector('button').onclick = () => {
    dialog.returnValue = ''
    search.value = ''
    search.oninput()
    dialog.showModal()
  }
  search.oninput = () => {
    for (const action of actions) action.hidden = !action.textContent.includes(search.value.trim())
    dialog.querySelector('span').hidden = actions.some((button) => !button.hidden)
  }
  search.onkeydown = (event) => {
    if (event.key === 'Enter' && !event.isComposing) {
      event.preventDefault()
      actions.find((button) => !button.hidden)?.click()
    }
  }
  dialog.onclose = () => {
    if (dialog.returnValue)
      root.querySelector('output').value =
        dialog.returnValue === 'files' ? '文件：设计说明、产品说明' : '最近一次提交：调整导航'
  }
}
