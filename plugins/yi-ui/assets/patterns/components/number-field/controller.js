export function mount(root) {
  const abort = new AbortController()
  const label = root.querySelector('label')
  const input = root.querySelector('input')
  let drag
  function setCount(value) {
    const count = Math.max(1, Math.min(120, Math.round(Number(value) || 1)))
    input.value = String(count)
    input.setAttribute('aria-valuenow', String(count))
  }
  function cancelDrag() {
    if (drag) setCount(drag.initial)
    drag = null
  }
  label.onpointerdown = (event) => {
    if (!event.isPrimary || event.button !== 0) return
    drag = { x: event.clientX, initial: Number(input.value) || 1 }
    label.setPointerCapture(event.pointerId)
  }
  label.onpointermove = (event) => {
    if (!drag) return
    const delta = Math.round((event.clientX - drag.x) / 5) * (event.shiftKey ? 5 : 1)
    setCount(drag.initial + delta)
  }
  label.onpointercancel = cancelDrag
  label.onpointerup = () => {
    drag = null
  }
  input.onblur = () => setCount(input.value)
  input.onkeydown = (event) => {
    if (event.isComposing) return
    const delta = event.shiftKey ? 5 : 1
    if (event.key === 'Enter') setCount(input.value)
    if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') return
    event.preventDefault()
    setCount(Number(input.value) + (event.key === 'ArrowUp' ? delta : -delta))
  }
  window.addEventListener(
    'keydown',
    (event) => {
      if (event.key === 'Escape') cancelDrag()
    },
    { signal: abort.signal },
  )
  window.addEventListener('blur', cancelDrag, { signal: abort.signal })
  root.querySelector('button').onclick = () => setCount(24)
  return () => abort.abort()
}
