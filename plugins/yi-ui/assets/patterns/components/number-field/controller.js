export function mount(root) {
  const abort = new AbortController()
  const listen = (target, type, handler) =>
    target.addEventListener(type, handler, { signal: abort.signal })
  const label = root.querySelector('label')
  const input = root.querySelector('input')
  let drag
  function cancelDrag() {
    if (drag) input.value = drag.initial
    drag = null
  }
  label.onpointerdown = (event) => {
    if (!event.isPrimary || event.button !== 0) return
    drag = { x: event.clientX, initial: input.valueAsNumber || 1 }
    label.setPointerCapture(event.pointerId)
  }
  label.onpointermove = (event) => {
    if (!drag) return
    const delta = Math.round((event.clientX - drag.x) / 5) * (event.shiftKey ? 5 : 1)
    input.value = Math.max(1, Math.min(120, drag.initial + delta))
  }
  label.onpointercancel = cancelDrag
  label.onpointerup = () => {
    drag = null
  }
  listen(window, 'keydown', (event) => {
    if (event.key === 'Escape') cancelDrag()
  })
  listen(window, 'blur', cancelDrag)
  input.onchange = () => {
    input.value = Math.min(120, Math.max(1, input.valueAsNumber || 1))
  }
  root.querySelector('button').onclick = () => {
    input.value = 24
  }

  return () => abort.abort()
}
