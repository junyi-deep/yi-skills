export function mount(root) {
  const input = root.querySelector('input')
  input.oninput = () => {
    root.querySelector('output').value = input.value
  }
}
