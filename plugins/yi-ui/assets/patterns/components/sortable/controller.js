export function mount(root) {
  const group = root.querySelector('.stack')
  let dragged
  function move(item, before) {
    group.insertBefore(item, before)
    item.querySelector('button').focus()
    const position = [...group.children].indexOf(item) + 1
    root.querySelector('output').value = item.firstChild.textContent + '已移至第 ' + position + ' 项'
  }
  for (const row of group.children) {
    row.querySelector('button').onclick = () => move(row, null)
    row.ondragstart = () => {
      dragged = row
    }
    row.ondragend = () => {
      dragged = null
    }
    row.ondragover = (event) => event.preventDefault()
    row.ondrop = (event) => {
      event.preventDefault()
      if (dragged) move(dragged, row)
    }
  }
}
