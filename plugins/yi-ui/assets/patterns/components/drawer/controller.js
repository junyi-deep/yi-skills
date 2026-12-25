export function mount(root) {
  root.querySelector('button').onclick = () => root.querySelector('dialog').showModal()
}
