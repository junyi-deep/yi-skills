export function mount(root) {
  const bar = root.querySelector('progress')
  const button = root.querySelector('button')
  const output = root.querySelector('output')
  let timer
  function stop() {
    clearInterval(timer)
    timer = undefined
    button.textContent = bar.value === 8 ? '重新开始' : '继续'
  }
  button.onclick = () => {
    if (timer) return stop()
    if (bar.value === 8) bar.value = 0
    button.textContent = '暂停'
    timer = setInterval(() => {
      bar.value++
      output.value = '已完成 ' + bar.value + '/8'
      if (bar.value === 8) stop()
    }, 500)
  }
}
