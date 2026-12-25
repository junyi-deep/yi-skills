export function mount(root) {
  const tabs = [...root.querySelectorAll('[role=tab]')]
  tabs.forEach((tab) => {
    tab.onclick = () => {
      for (const item of tabs) {
        item.setAttribute('aria-selected', String(tab === item))
        item.tabIndex = tab === item ? 0 : -1
        document.getElementById(item.getAttribute('aria-controls')).hidden = tab !== item
      }
      tab.focus()
    }
    tab.onkeydown = (event) => {
      if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
        event.preventDefault()
        tabs.find((item) => item !== tab).click()
      }
    }
  })
}
