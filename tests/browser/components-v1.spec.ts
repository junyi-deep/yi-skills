import { execFileSync, spawnSync } from 'node:child_process'
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { expect, test, type Page } from '@playwright/test'

const skill = 'plugins/yi-slides/skills/yi-slides'
const script = join(skill, 'scripts/build.py')

async function compile(page: Page, input: string | object) {
  const source = typeof input === 'string' ? join(skill, 'examples', input + '.json') : test.info().outputPath('deck.json')
  if (typeof input === 'object') writeFileSync(source, JSON.stringify(input))
  const out = test.info().outputPath('deck.html')
  execFileSync('python3', [script, source, out])
  await page.context().setOffline(true)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.setContent(readFileSync(out, 'utf8'))
  expect(await page.evaluate('window.yiSlides.audit()')).toEqual([])
}

test('Insight 沿用浅色主题，指标和表内强调标红，数据仍为蓝色', async ({ page }) => {
  await compile(page, 'insight-a')
  await expect(page.locator('main section')).toHaveCSS('background-color', 'rgb(241, 242, 243)')
  await expect(page.locator('h1 mark')).toHaveCSS('color', 'rgb(199, 33, 41)')
  await expect(page.locator('.kpi-row .tile')).toHaveCount(4)
  await expect(page.locator('.kpi-detail svg')).toHaveCount(4)
  await expect(page.locator('.trend-plot polyline')).toHaveCSS('stroke', 'rgb(40, 101, 219)')
  await expect(page.locator('tr.focus-row')).toContainText('长链推理')
  await expect(page.locator('tr.focus-row')).toHaveCSS('color', 'rgb(199, 33, 41)')
  await page.getByRole('button', { name: '放大：分任务回归结果' }).click()
  await expect(page.locator('dialog table')).toContainText('漏')
  await page.keyboard.press('Escape')
  await page.setViewportSize({width: 360, height: 780})
  expect(await page.evaluate('window.yiSlides.audit()')).toEqual([])
})

test('技术稿支持架构图缩放、标签、参数变化、稳定分支、图表数据和系列显隐', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', err => errors.push(err.message))
  await compile(page, 'components')
  await page.getByRole('button', {name:'放大：一次查询的路径'}).click()
  await page.getByRole('button', {name:'+', exact:true}).click()
  await expect(page.locator('dialog output')).toHaveText('125%')
  await page.locator('.diagram-viewport').press('ArrowRight')
  await expect(page.locator('.diagram-viewport .flow-items')).toHaveCSS('transform', /matrix\(1.25, 0, 0, 1.25, -36, 0\)/)
  await page.keyboard.press('Escape')
  const tab = page.locator('.switches button').nth(1)
  await tab.hover()
  await expect(page.getByRole('tooltip')).toContainText('决定')
  await tab.click()
  await expect(page.locator('.tabs .active')).toContainText('保留理由')
  await page.locator('.simulation input').press('End')
  await expect(page.locator('.simulation output')).toHaveText('100 → 6.4 元')
  await page.locator('.branches button').first().click()
  await expect(page.locator('main .snippet .keyword').first()).toHaveText('def')
  await expect(page.locator('main .snippet .focus-row')).toHaveCount(2)
  await expect(page.locator('main .diff .addition')).toHaveCount(2)
  await page.keyboard.press('End')
  await page.locator('main .plot-data').click()
  await expect(page.locator('.source-data tbody tr')).toHaveCount(3)
  await page.getByRole('button', {name:'仅摘要'}).click()
  await expect(page.locator('.source-data th:visible')).toHaveCount(2)
  await expect(page.locator('.series-preview path')).toHaveCount(1)
  await page.keyboard.press('Escape')
  await page.emulateMedia({media:'print'})
  await expect(page.locator('main .tabs .flow-items > div:visible')).toHaveCount(3)
  await expect(page.locator('main .plot-data')).toBeHidden()
  expect(errors).toEqual([])
})

test('管理简报使用独立的阅读版式', async ({ page }) => {
  await compile(page,'executive')
  await expect(page.locator('body')).toHaveClass('executive')
  await expect(page.locator('.timeline b')).toHaveCount(3)
})

test('暗色、自选强调色、彩色图片、本地热点与对照控件', async ({page}) => {
  const image = 'pixel.png'
  writeFileSync(test.info().outputPath(image),Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=', 'base64'))
  const card = {title:'示例',image,alt:'本地插图'}
  await compile(page,{
    title:'图片演示', style:'insight', density:'comfortable',theme:{mode:'dark',accent:'#ca0012',font:'PingFang SC'},
    slides:[{title:'对比与批注',lead:'本地媒体示例',focus:'批注',rows:[
      {cards:[{type:'picture',...card},{type:'device',...card},{type:'gallery',title:'图库',items:[[image,'前'],[image,'后']]}]},
      {cards:[{type:'hotspots',...card,items:[[50,50,'中心']]},{type:'comparison',before:image,after:image,alt:'前后',title:'对比'}]}
    ]}]
  })
  await expect(page.locator('main mark')).toHaveCSS('color','rgb(202, 0, 18)')
  await expect(page.locator('main img')).toHaveCount(7)
  await expect(page.locator('main .picture img')).toHaveCSS('filter','none')
  await page.locator('.hotspot-frame button').click()
  await expect(page.locator('.labels .focus-value')).toContainText('中心')
  await page.locator('main .comparison input').press('End')
  await expect(page.locator('.compare img').last()).toHaveCSS('clip-path',/100%/)
})

test('拒绝无效品牌主题、表格、注入和无效分支', () => {
  const source = test.info().outputPath('invalid.json')
  for (const [theme,card,reason] of [
    [{accent:'url(https://example.com)'},{body:'说明'},'六位'],
    [{font:"Arial';color:red"},{body:'说明'},'字体'],
    [{},{type:'table',columns:['甲','乙'],rows:[[1]],bar:2},'数组'],
    [{},{type:'branch',items:[['一','p1'],['二','missing']]},'分支目标'],
    [{},{type:'picture',image:'../escape.png',alt:'图片'},'输入文件所在目录'],
  ] as const) {
    writeFileSync(source,JSON.stringify({style:'insight',title:'拒绝无效输入',theme,slides:[
      {id:'p1',title:'验证',lead:'说明',rows:[{cards:[{title:'测试',...card}]}]}
    ]}))
    const result=spawnSync('python3',[script,source,test.info().outputPath('invalid.html')], {encoding:'utf8'})
    expect(result.status).not.toBe(0)
    expect(result.stderr).toContain(reason)
  }
})
