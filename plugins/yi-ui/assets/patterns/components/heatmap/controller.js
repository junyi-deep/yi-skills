export function mount(root) {
  const cells = root.querySelector('div')
  ;[2, 7, 1, 4, 9].forEach((count, index) => {
    const button = document.createElement('button')
    button.textContent = count
    button.dataset.tip = '星期' + '一二三四五'[index] + '提交 ' + count + ' 次'
    button.ariaLabel = button.dataset.tip
    button.style.background = 'color-mix(in srgb,var(--yi-accent) ' + count * 4 + '%,var(--yi-panel))'
    button.onclick = () => {
      root.querySelector('output').value = button.dataset.tip
    }
    cells.append(button)
  })
}
