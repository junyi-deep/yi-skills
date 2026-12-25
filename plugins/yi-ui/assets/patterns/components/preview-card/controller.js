export function mount(root) {
  const trigger = root.querySelector('button')
  const peek = root.querySelector('[popover]')
  let timer
  trigger.onpointerenter = (event) => {
    if (event.pointerType === 'mouse') timer = setTimeout(() => peek.showPopover(), 350)
  }
  trigger.onpointerleave = () => clearTimeout(timer)
  trigger.onpointerdown = () => clearTimeout(timer)
  peek.onpointerenter = () => clearTimeout(timer)
  peek.onpointerleave = () => {
    if (!peek.contains(document.activeElement)) peek.hidePopover()
  }
}
