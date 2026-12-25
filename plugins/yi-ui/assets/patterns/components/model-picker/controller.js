export function mount(root) {
  const input = root.querySelector('input')
  const list = root.querySelector('[role=listbox]')
  const choices = ['通用 · 标准', '通用 · 快速', '推理 · 深度', '推理 · 代码', '本地 · 离线']
  let selected = input.value
  let active = 0
  function closeList() {
    input.value = selected
    list.hidden = true
    input.setAttribute('aria-expanded', 'false')
    input.removeAttribute('aria-activedescendant')
  }
  function activate(index) {
    const options = list.querySelectorAll('[role=option]')
    input.removeAttribute('aria-activedescendant')
    if (!options.length) return
    active = (index + options.length) % options.length
    options.forEach((item, position) => item.classList.toggle('active', position === active))
    input.setAttribute('aria-activedescendant', options[active].id)
    options[active].scrollIntoView({ block: 'nearest' })
  }
  function showOptions(query = '') {
    list.replaceChildren()
    list.hidden = false
    input.setAttribute('aria-expanded', 'true')
    const ordered = [selected, ...choices.filter((name) => name !== selected)]
    for (const name of ordered.filter((name) => name.includes(query.trim()))) {
      const option = document.createElement('div')
      option.id = 'model-' + choices.indexOf(name)
      option.role = 'option'
      option.setAttribute('aria-selected', String(name === selected))
      option.textContent = name + (name === selected ? '　最近使用' : '')
      option.onmousedown = (event) => event.preventDefault()
      option.onclick = () => {
        selected = name
        root.querySelector('output').textContent = '当前使用' + name
        closeList()
      }
      list.append(option)
    }
    if (!list.childElementCount) list.textContent = '没有匹配的模型'
    activate(0)
  }
  input.onfocus = () => {
    input.select()
    showOptions()
  }
  input.onclick = () => {
    if (list.hidden) showOptions()
  }
  input.oninput = (event) => {
    if (!event.isComposing) showOptions(input.value)
  }
  input.oncompositionend = () => showOptions(input.value)
  input.onblur = closeList
  input.onkeydown = (event) => {
    if (event.isComposing) return
    if (event.key === 'Escape') {
      event.preventDefault()
      closeList()
    }
    if (['ArrowUp', 'ArrowDown'].includes(event.key)) {
      event.preventDefault()
      if (list.hidden) showOptions()
      else activate(active + (event.key === 'ArrowUp' ? -1 : 1))
    }
    if (event.key === 'Enter' && !list.hidden) {
      event.preventDefault()
      list.querySelector('.active')?.click()
    }
  }
}
