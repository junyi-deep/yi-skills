export function mountCombobox(input, listbox, options, onSelect) {
  let selected
  let active = -1
  let visible = []

  function setActive(index) {
    active = index
    const items = [...listbox.querySelectorAll('[role="option"]')]
    items.forEach((item, i) => item.toggleAttribute('data-active', i === index))
    if (items[index]) {
      input.setAttribute('aria-activedescendant', items[index].id)
      items[index].scrollIntoView({ block: 'nearest' })
    } else input.removeAttribute('aria-activedescendant')
  }

  function close() {
    listbox.hidden = true
    input.setAttribute('aria-expanded', 'false')
    input.removeAttribute('aria-activedescendant')
  }

  function select(id) {
    selected = id
    input.value = options.get(id)[0]
    onSelect(id)
    close()
  }

  function show(query = '') {
    visible = [...options.keys()].filter((id) => options.get(id)[0].includes(query.trim()))
    const items = visible.map((id, index) => {
      const option = document.createElement('li')
      option.id = listbox.id + '-' + index
      option.setAttribute('role', 'option')
      option.setAttribute('aria-selected', String(id === selected))
      option.textContent = options.get(id)[0]
      option.dataset.tip = '选择布局：' + option.textContent
      option.addEventListener('mousedown', (event) => event.preventDefault())
      option.addEventListener('click', () => select(id))
      return option
    })
    if (!items.length) {
      const empty = document.createElement('li')
      empty.className = 'no-results'
      empty.setAttribute('role', 'presentation')
      empty.textContent = '没有匹配的布局'
      items.push(empty)
    }
    listbox.replaceChildren(...items)
    listbox.hidden = false
    input.setAttribute('aria-expanded', 'true')
    setActive(-1)
  }

  input.addEventListener('focus', () => show())
  input.addEventListener('click', () => {
    if (listbox.hidden) show()
  })
  input.addEventListener('input', () => show(input.value))
  input.addEventListener('blur', (event) => {
    if (!listbox.contains(event.relatedTarget)) close()
  })
  input.addEventListener('keydown', (event) => {
    if (event.isComposing) return
    if (['ArrowDown', 'ArrowUp'].includes(event.key)) {
      event.preventDefault()
      if (listbox.hidden) show()
      if (!visible.length) return
      const sign = event.key === 'ArrowDown' ? 1 : -1
      setActive(
        active === -1
          ? sign === 1
            ? 0
            : visible.length - 1
          : (active + sign + visible.length) % visible.length,
      )
    } else if (event.key === 'Enter' && !listbox.hidden && active >= 0) {
      event.preventDefault()
      select(visible[active])
    } else if (event.key === 'Escape' && !listbox.hidden) {
      event.preventDefault()
      if (selected) select(selected)
      else close()
    }
  })
  return { select }
}
