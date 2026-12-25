export function mount(root) {
  const panel = root.querySelector('.row')
  function refresh() {
    const count = root.querySelectorAll(':checked').length
    panel.hidden = count === 0
    root.querySelector('output').value = '已选 ' + count + ' 项'
  }
  function clearSelection() {
    root.querySelectorAll('input').forEach((input) => {
      input.checked = false
    })
    refresh()
    root.querySelector('input').focus()
  }
  root.onchange = refresh
  root.onkeydown = (event) => {
    if (event.key === 'Escape') clearSelection()
  }
  root.querySelector('button').onclick = clearSelection
}
