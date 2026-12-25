export function mount(root) {
  const tasks = [
    ['读取文件', 18],
    ['生成索引', 41],
    ['整理目录', 31],
    ['执行检查', 65],
    ['导出报告', 9],
  ]
  const [sort, prev, next] = root.querySelectorAll('button')
  const selected = new Set()
  let offset = 0
  function update() {
    root.querySelector('output').value = '第 ' + (1 + offset / 3) + ' 页 · 已选 ' + selected.size
  }
  function draw() {
    const body = root.querySelector('tbody')
    body.replaceChildren()
    for (const [name, duration] of tasks.slice(offset, offset + 3)) {
      const row = body.insertRow()
      const label = document.createElement('label')
      const check = document.createElement('input')
      check.type = 'checkbox'
      check.checked = selected.has(name)
      check.onchange = () => {
        if (check.checked) selected.add(name)
        else selected.delete(name)
        update()
      }
      label.append(check, ' ' + name)
      row.insertCell().append(label)
      row.insertCell().textContent = duration + ' 秒'
    }
    prev.disabled = offset === 0
    next.disabled = offset + 3 >= tasks.length
    update()
  }
  sort.onclick = () => {
    const ascending = sort.parentElement.ariaSort !== 'ascending'
    sort.parentElement.ariaSort = ascending ? 'ascending' : 'descending'
    sort.textContent = ascending ? '耗时升序' : '耗时降序'
    tasks.sort((left, right) => (left[1] - right[1]) * (ascending ? 1 : -1))
    offset = 0
    draw()
  }
  prev.onclick = () => {
    offset -= 3
    draw()
  }
  next.onclick = () => {
    offset += 3
    draw()
  }
  root.onkeydown = (event) => {
    if (event.key === 'Escape') {
      selected.clear()
      draw()
    }
  }
  draw()
}
