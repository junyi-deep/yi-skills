export function mount(root) {
  const field = root.querySelector('textarea')
  const [cancelEdit, send] = root.querySelectorAll('button')
  const status = root.querySelector('output')
  let previous = ''
  function update() {
    send.disabled = !field.value.trim()
    field.style.height = 'auto'
    field.style.height = Math.min(180, field.scrollHeight + 2) + 'px'
  }
  function clear() {
    field.value = ''
    cancelEdit.hidden = true
    send.textContent = '发送'
    update()
    field.focus()
  }
  field.oninput = update
  cancelEdit.onclick = clear
  send.onclick = () => {
    previous = field.value.trim()
    status.textContent = '我的消息 · ' + previous
    clear()
  }
  field.onkeydown = (event) => {
    if (event.isComposing) return
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault()
      send.click()
    } else if (event.key === 'ArrowUp' && previous && !field.value) {
      event.preventDefault()
      field.value = previous
      send.textContent = '保存修改'
      cancelEdit.hidden = false
      update()
    } else if (event.key === 'Escape' && !cancelEdit.hidden) clear()
  }
}
