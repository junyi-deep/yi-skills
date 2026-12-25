export function mount(root) {
  const handle = root.querySelector('[role=separator]')
  const parent = handle.parentElement
  const fit = root.querySelector('button')
  let manual = 45
  let fitted = false
  let initial
  function resize(value, auto = false) {
    const percent = Math.max(25, Math.min(70, Math.round(value)))
    if (!auto) manual = percent
    fitted = auto
    fit.textContent = auto ? '恢复尺寸' : '适配内容'
    parent.style.setProperty('--left', percent + '%')
    handle.setAttribute('aria-valuenow', percent)
  }
  handle.onpointerdown = (event) => {
    initial = { x: event.clientX, value: Number(handle.getAttribute('aria-valuenow')) }
    handle.setPointerCapture(event.pointerId)
  }
  handle.onpointermove = (event) => {
    if (initial) resize(initial.value + (100 * (event.clientX - initial.x)) / parent.clientWidth)
  }
  handle.onpointerup = () => {
    initial = null
  }
  handle.onpointercancel = () => {
    if (initial) resize(initial.value)
    initial = null
  }
  handle.onkeydown = (event) => {
    if (['ArrowLeft', 'ArrowRight'].includes(event.key)) {
      event.preventDefault()
      resize(Number(handle.getAttribute('aria-valuenow')) + (event.key === 'ArrowLeft' ? -5 : 5))
    }
  }
  fit.onclick = handle.ondblclick = () => {
    const range = document.createRange()
    range.selectNodeContents(parent.firstElementChild)
    const width = range.getBoundingClientRect().width + 16
    if (fitted) resize(manual)
    else resize((100 * width) / parent.clientWidth, true)
  }
}
