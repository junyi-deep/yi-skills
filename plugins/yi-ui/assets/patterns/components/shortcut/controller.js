export function mount(root) {
  const input = root.querySelector('input')
  input.onkeydown = (event) => {
    if (event.key === 'Tab' || event.isComposing) return
    event.preventDefault()
    if (event.key === 'Escape') {
      input.value = input.defaultValue
      return
    }
    if (event.key.length === 1 && (event.ctrlKey || event.metaKey || event.altKey)) {
      input.value = ['Control', 'Meta', 'Alt', 'Shift']
        .filter((name) => event.getModifierState(name))
        .concat(event.key.toUpperCase())
        .join(' + ')
    }
  }
}
