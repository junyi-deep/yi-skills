export function mount(root) {
  const [back, next] = root.querySelectorAll('button')
  const current = root.querySelector('select')
  function draw() {
    const index = current.selectedIndex
    back.disabled = index === 0
    next.disabled = index === current.length - 1
    root.querySelector('output').value =
      '显示第 ' + (index * 10 + 1) + '–' + (index + 1) * 10 + ' 条记录'
  }
  back.onclick = () => {
    current.selectedIndex--
    draw()
  }
  next.onclick = () => {
    current.selectedIndex++
    draw()
  }
  current.onchange = draw
  draw()
}
