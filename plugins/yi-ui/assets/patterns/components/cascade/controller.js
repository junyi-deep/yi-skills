export function mount(root) {
  const [group, item] = root.querySelectorAll('select')
  const categories = { 模型: ['通用', '推理'], 工具: ['搜索', '文件'] }
  item.onchange = () => {
    root.querySelector('output').value = group.value + ' / ' + item.value
  }
  group.onchange = () => {
    item.replaceChildren(...categories[group.value].map((value) => new Option(value, value)))
    item.onchange()
  }
  group.onchange()
}
