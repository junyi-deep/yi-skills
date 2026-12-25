// file:// 也能预览，按需只加载一个栈。跨页面导航保留框架参数。
(() => {
  const query = new URLSearchParams(location.search)
  const theme = query.get('theme')
  if (theme === 'light' || theme === 'dark') {
    document.documentElement.dataset.previewTheme = theme
    document.documentElement.dataset.theme = theme
  }
  const framework = query.get('framework') === 'vue' ? 'vue' : 'react'
  const url = new URL(framework + '.js', document.currentScript.src)
  const script = document.createElement('script')
  script.src = url.href
  document.head.append(script)
  document.addEventListener('click', (event) => {
    const link = event.target.closest('a[href]')
    if (!link || !link.getAttribute('href').startsWith('../')) return
    const target = new URL(link.href)
    if (target.protocol === 'file:' && target.pathname.endsWith('/')) target.pathname += 'index.html'
    for (const key of ['framework','theme']) {
      if (query.has(key)) target.searchParams.set(key,query.get(key))
    }
    link.href = target.href
  }, true)
})()
