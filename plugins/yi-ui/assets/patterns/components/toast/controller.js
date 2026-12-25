export function mount(root) {
  const [archive, undo] = root.querySelectorAll('button')
  function setArchived(active) {
    archive.hidden = active
    undo.parentElement.hidden = !active
    ;(active ? undo : archive).focus()
  }
  archive.onclick = () => setArchived(true)
  undo.onclick = () => setArchived(false)
}
