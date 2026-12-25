export function mount(root) {
  if (matchMedia('(max-width:789px)').matches) root.querySelector('details').open = false
}
