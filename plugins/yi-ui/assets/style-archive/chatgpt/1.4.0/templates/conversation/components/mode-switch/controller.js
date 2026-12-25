export function mountModeSwitch(container, onChange) {
  const buttons = [...container.querySelectorAll('button[data-mode]')]
  return {
    select(mode) {
      buttons.forEach((button) =>
        button.setAttribute('aria-pressed', String(button.dataset.mode === mode)),
      )
    },
    connect() {
      for (const button of buttons) button.addEventListener('click', () => onChange(button.dataset.mode))
      container.addEventListener('keydown', (event) => {
        const current = buttons.indexOf(document.activeElement)
        if (current < 0 || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return
        event.preventDefault()
        const direction = event.key === 'ArrowRight' ? 1 : -1
        const next = buttons[(current + direction + buttons.length) % buttons.length]
        next.focus()
        onChange(next.dataset.mode)
      })
    },
  }
}
