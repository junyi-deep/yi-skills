export function mount(root) {
  const input = root.querySelector('input')
  const tags = new Set()
  input.onkeydown = (event) => {
    const value = input.value.trim()
    if (event.key !== 'Enter' || event.isComposing || !value) return
    const output = root.querySelector('output')
    if (tags.has(value)) {
      output.value = '标签已存在'
      return
    }
    tags.add(value)
    const chip = document.createElement('button')
    chip.textContent = value + ' ×'
    chip.dataset.tip = '移除标签 ' + value
    chip.setAttribute('aria-label', chip.dataset.tip)
    chip.onclick = () => {
      tags.delete(value)
      chip.remove()
      input.focus()
    }
    root.querySelector('.row').append(chip)
    input.value = output.value = ''
  }
}
