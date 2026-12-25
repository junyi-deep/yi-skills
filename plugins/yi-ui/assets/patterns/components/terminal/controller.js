export function mount(root) {
  root.querySelector('input').onchange = (event) => {
    root.querySelector('span').hidden = event.target.checked
  }
}
