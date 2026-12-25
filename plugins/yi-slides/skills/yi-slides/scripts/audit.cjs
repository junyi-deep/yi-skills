// 只检查本次由 build.py 编译出的离线稿。未受信任的外部 HTML 不能进入此入口。
const { createRequire } = require('node:module')
const { homedir } = require('node:os')
const { join, resolve } = require('node:path')
const { pathToFileURL } = require('node:url')
const engines = createRequire(resolve(process.env.YI_SLIDES_ENGINES || join(homedir(), '.yi-slides/engines'), 'package.json'))
function engine(name) {
  try { return require.resolve(name) } catch { return engines.resolve(name) }
}
async function audit(path, output) {
  const { chromium } = require(engine('playwright'))
  const browser = await chromium.launch()
  const issues = [], viewports = []
  try {
    const tab = await browser.newPage({ offline: true, reducedMotion: 'reduce' })
    tab.on('pageerror', error => issues.push({ reason: error.message }))
    tab.on('request', req => {
      if (/^https?:/.test(req.url())) issues.push({ reason: '出现外部请求' })
    })
    await tab.goto(pathToFileURL(path).href)
    await tab.evaluate(async () => {
      await document.fonts.ready
      await Promise.allSettled([...document.images].map(img => img.decode()))
      document.querySelector('dialog[open]')?.close()
      window.yiSlides.goTo(0)
    })
    for (const [width, height] of [[1600,948],[1440,900],[844,390],[360,780]]) {
      await tab.setViewportSize({ width, height })
      const checks = await tab.evaluate(async () => {
        await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))
        return window.yiSlides.audit()
      })
      const viewport = width+'×'+height
      viewports.push(viewport)
      for (const item of checks) issues.push({ viewport, ...item })
      if (width !== 1600) continue
      const count = await tab.locator('main > section').count()
      for (let n=0; n<count; n++) {
        await tab.evaluate(index => {
          const api = window.yiSlides
          for (let k=0; k<api.steps(index); k++) api.goTo(index,k)
        },n)
        if (output) {
          await tab.evaluate(() => document.body.classList.add('exporting'))
          await tab.evaluate(i => window.yiSlides.goTo(i), n)
          await tab.locator('main').screenshot({path:join(output,String(n+1).padStart(3,'0')+'.png')})
          await tab.evaluate(() => document.body.classList.remove('exporting'))
        }
      }
    }
    console.log(JSON.stringify({ issues, viewports }))
  } finally { await browser.close() }
}
if (process.argv[2] === '--engines') {
  const info = { nodeVersion: process.versions.node }
  for (const name of ['echarts','@antv/infographic/ssr','d3']) {
    try { engine(name); info[name] = true } catch { info[name] = false }
  }
  console.log(JSON.stringify(info))
} else {
  audit(process.argv[2],process.argv[3]).catch(e => {
    console.error('请检查 Playwright 和 Chromium 安装或播放脚本。', e.message)
    process.exitCode = 1
  })
}
