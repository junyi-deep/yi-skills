export function mount(root) {
  const input = root.querySelector('input')
  const image = root.querySelector('img')
  const clear = root.querySelector('button')
  const info = root.querySelector('output')
  function reset() {
    URL.revokeObjectURL(image.src)
    image.removeAttribute('src')
    image.hidden = clear.hidden = true
    info.textContent = '仅在本地预览'
  }
  function preview(file) {
    reset()
    info.style.display = 'block'
    if (!file) return
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) {
      info.textContent = '请选择 PNG、JPEG 或 WebP'
      input.value = ''
      return
    }
    image.src = URL.createObjectURL(file)
    image.hidden = clear.hidden = false
    info.textContent = file.name
  }
  image.onerror = () => {
    reset()
    info.textContent = '图片损坏，请重新选择'
  }
  input.onchange = () => preview(input.files[0])
  root.ondragover = (event) => event.preventDefault()
  root.ondrop = (event) => {
    event.preventDefault()
    input.value = ''
    preview(event.dataTransfer.files[0])
  }
  clear.onclick = () => {
    reset()
    input.value = ''
    input.focus()
  }
  return () => URL.revokeObjectURL(image.src)
}
