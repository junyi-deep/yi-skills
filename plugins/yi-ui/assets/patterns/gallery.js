export function mountGallery(body = document.body) {
  const theme = body.querySelector('#theme')
  if (theme)
    theme.onclick = () => {
      const dark = document.documentElement.dataset.theme !== 'dark'
      document.documentElement.dataset.theme = dark ? 'dark' : 'light'
      theme.setAttribute('aria-pressed', String(dark))
      theme.dataset.tip = dark ? '切换浅色模式' : '切换深色模式'
    }

  if (body.matches('.product, .launch')) {
    if (body.querySelector('.feature')) return
    const launch = body.classList.contains('launch')
    body.querySelector('h1').textContent = launch ? '拾页 2.0' : '拾页 · 界面审查'
    const hero = document.createElement('article')
    hero.className = 'feature'
    hero.innerHTML = `<div><small>${launch ? '新版本发布' : '设计与开发协作'}</small>
    <h2>${launch ? '每次修改，\n都能回看。' : '从一张截图，\n找到交互问题。'}</h2>
    <p>${launch ? '切换报告与历史记录，追溯每次修复。' : '把宽窄屏、键盘与操作提示放进同一份审查报告。'}</p></div>
    <div class="report"><div class="row"><b>导航栏审查</b><small>第 03 版</small></div>
      <div class="report-preview" aria-hidden="true"><div></div><div></div><div></div></div>
      <div class="row"><span>键盘焦点</span><strong>通过</strong></div>
      <div class="row"><span>窄屏菜单</span><strong>待复核</strong></div></div>`
    const actions = document.createElement('div')
    actions.className = 'row'
    for (const key of [launch ? 'drawer' : 'dialog', 'preview-card']) {
      const part = body.querySelector('[data-component="' + key + '"]')
      const action = part.querySelector('button')
      if (key !== 'preview-card') {
        action.classList.add('primary')
        action.textContent = '查看审查范围'
      }
      actions.append(part)
    }
    hero.firstElementChild.append(actions)
    body.querySelector('header').after(hero)
    body.querySelector('[data-component=comparison] h2').textContent = '一次审查需要多久？'
    body.querySelector('.gallery section:not([data-component=comparison]) h2').textContent = launch
      ? '审查报告'
      : '常见问题'
  }
}
