export function mountOptionMenu(trigger, menu, onSelect) {
  const options = [...menu.querySelectorAll('[role="menuitemradio"]')]

  function focusAt(index) {
    options[(index + options.length) % options.length]?.focus()
  }

  function position() {
    if (!menu.matches(':popover-open')) return
    const anchor = trigger.getBoundingClientRect()
    menu.style.left = Math.max(12, Math.min(anchor.left, innerWidth - menu.offsetWidth - 12)) + 'px'
    const below = innerHeight - anchor.bottom
    menu.style.top =
      (below >= menu.offsetHeight + 12
        ? anchor.bottom + 7
        : Math.max(8, anchor.top - menu.offsetHeight - 7)) + 'px'
  }
  window.addEventListener('resize', position)
  window.addEventListener('scroll', position)
  function open(index) {
    menu.showPopover()
    position()
    focusAt(index)
  }

  function close(restoreFocus) {
    if (menu.matches(':popover-open')) menu.hidePopover()
    if (restoreFocus) trigger.focus()
  }

  menu.addEventListener('toggle', (event) => {
    trigger.setAttribute('aria-expanded', String(event.newState === 'open'))
  })
  trigger.addEventListener('click', () => {
    if (menu.matches(':popover-open')) close(false)
    else
      open(
        Math.max(
          0,
          options.findIndex((option) => option.getAttribute('aria-checked') === 'true'),
        ),
      )
  })
  trigger.addEventListener('keydown', (event) => {
    if (!['ArrowDown', 'ArrowUp'].includes(event.key)) return
    event.preventDefault()
    if (!menu.matches(':popover-open')) open(event.key === 'ArrowDown' ? 0 : options.length - 1)
  })
  menu.addEventListener('keydown', (event) => {
    const index = options.indexOf(document.activeElement)
    const next = { ArrowDown: index + 1, ArrowUp: index - 1, Home: 0, End: options.length - 1 }[
      event.key
    ]
    if (next !== undefined) {
      event.preventDefault()
      focusAt(next)
    } else if (event.key === 'Escape') {
      event.preventDefault()
      close(true)
    } else if (event.key === 'Tab') {
      close(true)
    }
  })
  for (const option of options) {
    option.addEventListener('click', () => {
      options.forEach((item) => item.setAttribute('aria-checked', String(item === option)))
      onSelect(option.dataset.value, option.querySelector('strong').textContent)
      close(true)
    })
  }
  window.addEventListener('resize', () => close(false))
}
