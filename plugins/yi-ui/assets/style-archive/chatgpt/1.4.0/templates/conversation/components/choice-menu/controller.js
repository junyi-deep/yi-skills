export function mountChoice(name, initial, commit) {
  const control = document.getElementById(name)
  const menu = document.getElementById(name + '-menu')
  const items = [...menu.querySelectorAll('[role=menuitemradio]')]
  control.setAttribute('aria-haspopup', 'menu')
  control.setAttribute('aria-expanded', 'false')
  function select(item) {
    for (const option of items) option.setAttribute('aria-checked', String(option === item))
    document.getElementById(name + '-value').textContent = item.textContent
  }
  select(items.find((item) => item.dataset.value === initial) ?? items[0])
  function position() {
    if (!menu.matches(':popover-open')) return
    const rect = control.getBoundingClientRect()
    menu.style.left =
      Math.min(innerWidth - menu.offsetWidth - 10, Math.max(10, rect.right - menu.offsetWidth)) + 'px'
    menu.style.top =
      Math.max(
        10,
        rect.bottom + menu.offsetHeight + 14 < innerHeight
          ? rect.bottom + 4
          : rect.top - menu.offsetHeight - 4,
      ) + 'px'
  }
  window.addEventListener('resize', position)
  window.addEventListener('scroll', position)
  menu.addEventListener('beforetoggle', (event) => {
    if (event.newState === 'open') menu.style.visibility = 'hidden'
  })
  menu.addEventListener('toggle', ({ newState }) => {
    control.setAttribute('aria-expanded', String(newState === 'open'))
    if (newState === 'open') {
      position()
      menu.style.visibility = 'visible'
      menu.querySelector('[aria-checked=true]').focus()
    }
  })
  control.addEventListener('keydown', (event) => {
    if (['ArrowDown', 'ArrowUp'].includes(event.key)) {
      event.preventDefault()
      control.click()
    }
  })
  menu.addEventListener('keydown', (event) => {
    const i = items.indexOf(document.activeElement)
    const next = { ArrowDown: i + 1, ArrowUp: i - 1, Home: 0, End: items.length - 1 }[event.key]
    if (next !== undefined) {
      event.preventDefault()
      items[(next + items.length) % items.length].focus()
    } else if (event.key === 'Tab' || event.key === 'Escape') {
      menu.hidePopover()
      control.focus()
    }
  })
  for (const item of items)
    item.addEventListener('click', () => {
      if (commit(item.dataset.value)) select(item)
      menu.hidePopover()
      control.focus()
    })
}
