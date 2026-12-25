export function mount(root) {
  const [start, end] = root.querySelectorAll('input')
  root.oninput = () => {
    end.min = start.value
    const status = root.querySelector('output')
    if (!start.value || !end.value) status.value = '请选择起止日期'
    else
      status.value = end.validity.valid
        ? start.value + ' 至 ' + end.value
        : '结束日期应晚于或等于开始日期'
  }
}
