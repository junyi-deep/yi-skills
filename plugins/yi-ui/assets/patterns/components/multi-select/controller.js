export function mount(root) {
  function refresh() {
    root.querySelector('output').value =
      [...root.querySelectorAll(':checked')].map((item) => item.value).join('、') || '全部状态'
  }
  root.onchange = refresh
  root.querySelector('button').onclick = () => {
    root.querySelectorAll('input').forEach((item) => {
      item.checked = false
    })
    refresh()
  }
}
