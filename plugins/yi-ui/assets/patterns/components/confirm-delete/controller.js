import { show, dismiss, cancelTimer } from '../../../kit/tooltip.js'
export function mount(root) {
  const abort = new AbortController()
  const listen = (target, type, handler) =>
    target.addEventListener(type, handler, { signal: abort.signal })
  const [button, restore] = root.querySelectorAll('button')
  const [trash, confirm] = button.querySelectorAll('svg')
  const message = root.querySelector('output')
  let armedAt
  function reset() {
    armedAt = undefined
    button.removeAttribute('data-armed')
    trash.removeAttribute('hidden')
    confirm.setAttribute('hidden', '')
    button.dataset.tip = button.ariaLabel = '删除评审草稿'
    message.value = ''
    dismiss()
  }
  button.onkeydown = (event) => {
    if (event.key === 'Escape') reset()
    if (event.repeat && ['Enter', ' '].includes(event.key)) event.preventDefault()
  }
  button.onblur = reset
  button.onclick = (event) => {
    if (event.detail > 1) return
    button.focus()
    if (armedAt === undefined) {
      armedAt = performance.now()
      button.setAttribute('data-armed', '')
      trash.setAttribute('hidden', '')
      confirm.removeAttribute('hidden')
      button.ariaLabel = '确认删除评审草稿'
      message.value = button.dataset.tip = '再次确认将评审草稿移入回收站，可恢复'
      show(button)
      cancelTimer()
    } else if (performance.now() - armedAt >= 350) {
      reset()
      button.hidden = true
      restore.hidden = false
      restore.focus()
      message.value = '已移入回收站'
    }
  }
  restore.onclick = () => {
    restore.hidden = true
    button.hidden = false
    message.value = '已恢复'
    button.focus()
  }
  listen(document, 'pointerdown', (event) => {
    if (armedAt !== undefined && !button.contains(event.target)) reset()
  })
  listen(window, 'blur', () => {
    if (armedAt !== undefined) reset()
  })
  button.addEventListener('pointerout', () => {
    if (armedAt !== undefined) queueMicrotask(cancelTimer)
  })

  return () => abort.abort()
}
