export function mount(root) {
  const button = root.querySelector('button')
  const code = root.querySelector('code')
  let timer
  button.onclick = async () => {
    try {
      await navigator.clipboard.writeText(code.textContent)
      button.textContent = '已复制'
      root.querySelector('output').value = '已复制到剪贴板'
      clearTimeout(timer)
      timer = setTimeout(() => {
        button.textContent = '复制命令'
      }, 2000)
    } catch {
      getSelection().selectAllChildren(code)
      root.querySelector('output').value = '请手动复制所选内容'
    }
  }
}
