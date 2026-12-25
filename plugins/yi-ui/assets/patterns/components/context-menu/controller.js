export function mount(root) {
  const menu = root.querySelector('[popover]')
  root.oncontextmenu = (event) => {
    event.preventDefault()
    menu.showPopover()
    menu.querySelector('button').focus()
  }
  menu.onclick = (event) => {
    if (!event.target.matches('button')) return
    root.querySelector('output').value =
      event.target.textContent === '查看路径' ? 'src/main.ts' : 'TypeScript'
    menu.hidePopover()
    root.querySelector('button').focus()
  }
}
