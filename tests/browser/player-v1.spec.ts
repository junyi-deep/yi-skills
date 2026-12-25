import { execFileSync } from 'node:child_process'
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { test, expect, type Page } from '@playwright/test'

const skill = 'plugins/yi-slides/skills/yi-slides'
async function loadDeck(page: Page, view = 'slide') {
  const chapter = { id: 'first', title: '第一章' }
  const deck = {
    title: '播放与导出测试', style: 'keynote', navigation: { view },
    presenter: { duration: 120 }, chapters: [chapter, { id: 'second', title: '第二章' }],
    slides: [
      { id: 'intro', title: '开场', chapter: chapter.id, duration: 30, notes: '这是讲稿', lead: '主张' },
      { id: 'result', title: '核心结果', chapter: chapter.id, transition: 'push', layout:'number', value:'25%', lead:'解读' },
      { id: 'steps', title: '三步', chapter: 'second', layout: 'sequence', lead: '流程',
        items:[0,1,2].map(step => ({title: String(step+1),step,body:'讲解'})) },
      { id: 'end', title: '演示结束', chapter: 'second', layout: 'scene', scene:'data-compression',
        nodes:['材料','摘要','结论'], steps:['提取','核对','保存'], lead:'结果' },
    ],
  }
  const input = test.info().outputPath('示例.json')
  const output = test.info().outputPath('演示.html')
  writeFileSync(input, JSON.stringify(deck))
  execFileSync('python3', [join(skill, 'scripts/build.py'), input, output])
  await page.context().setOffline(true)
  const errors: string[] = []
  page.on('pageerror', e => errors.push(e.message))
  await page.goto(pathToFileURL(output).href)
  return () => expect(errors).toEqual([])
}

test('分页器、缩略图、键盘、滚轮及静态定位', async ({page}) => {
  const check = await loadDeck(page)
  const pos = page.locator('#position')
  await page.mouse.wheel(0,160)
  await expect(pos).toHaveText('2/4')
  await page.mouse.wheel(0,-120)
  await expect(pos).toHaveText('1/4')
  await page.locator('#last').hover()
  await expect(page.getByRole('tooltip')).toContainText('尾页')
  await page.locator('#last').click()
  await expect(pos).toHaveText('4/4 · 3/3')
  await page.locator('#first').click()
  await page.keyboard.press('3')
  await page.keyboard.press('Enter')
  await expect(pos).toHaveText('3/4 · 1/3')
  await page.keyboard.press('ArrowDown')
  await expect(pos).toHaveText('3/4 · 2/3')
  await page.keyboard.press('Shift+Space')
  await expect(pos).toHaveText('3/4 · 1/3')
  await page.keyboard.press('PageDown')
  await expect(pos).toHaveText('4/4 · 1/3')
  await page.keyboard.press('o')
  await expect(page.locator('.slide-pick')).toHaveCount(4)
  await page.getByRole('searchbox').fill('核心')
  await expect(page.locator('.slide-pick:visible')).toHaveCount(1)
  await expect(page.locator('.slide-pick:visible .preview section')).toBeVisible()
  await page.keyboard.press('Enter')
  await expect(pos).toHaveText('2/4')
  await page.setViewportSize({width:1440,height:900})
  expect(await page.evaluate('window.yiSlides.audit()')).toEqual([])
  await page.setViewportSize({width:360,height:780})
  expect(await page.evaluate('window.yiSlides.audit()')).toEqual([])
  await page.locator('#more').click()
  await page.getByRole('button',{name:'导出与打印'}).press('Tab')
  await expect(page.getByRole('tooltip')).toContainText('快捷键')
  await page.keyboard.press('Escape')
  await page.evaluate('window.yiSlides.goTo(2)')
  await expect(pos).toHaveText('3/4 · 3/3')
  expect(await page.evaluate('window.yiSlides.steps(2)')).toBe(3)
  await page.evaluate('window.yiSlides.jump("intro")')
  await expect(pos).toHaveText('1/4')
  check()
})

test('连续阅读支持原生滚动、章节跳转及原步骤恢复',async ({page})=>{
  const check = await loadDeck(page,'scroll')
  await expect(page.locator('main section:visible')).toHaveCount(4)
  await expect(page.locator('.tile:visible')).toHaveCount(3)
  await page.getByRole('button',{name:'第二章'}).click()
  await expect(page.locator('#position')).toHaveText('3/4')
  await page.mouse.move(330,300)
  await page.mouse.wheel(0,680)
  await expect(page.locator('#position')).toHaveText('4/4')
  await page.keyboard.press('v')
  await expect(page.locator('#position')).toHaveText('4/4 · 1/3')
  await page.keyboard.press('ArrowRight')
  await page.keyboard.press('v')
  await page.keyboard.press('v')
  await expect(page.locator('#position')).toHaveText('4/4 · 2/3')
  await expect(page.locator('main section:visible')).toHaveCount(1)
  check()
})

test('演讲者窗口双向同步、冻结、屏幕切换、排练记录、重新连接',async ({page})=>{
  const check = await loadDeck(page)
  const popup = page.waitForEvent('popup')
  await page.keyboard.press('s')
  const monitor = await popup
  const errors: string[] = []
  monitor.on('pageerror',e=>errors.push(e.message))
  await expect(monitor.locator('#script')).toContainText('这是讲稿')
  await expect(monitor.locator('#next-preview h1')).toHaveText('核心结果')
  await monitor.locator('#tool-p').click()
  await monitor.locator('#forward').click()
  await expect(page.locator('#position')).toHaveText('2/4')
  await expect(page.locator('.audience-screen h1')).toHaveText('开场')
  await monitor.locator('#tool-w').click()
  await expect(page.locator('.audience-screen')).toHaveAttribute('data-state','white')
  await monitor.keyboard.press('Escape')
  await expect(page.locator('.audience-screen')).toBeHidden()
  await page.keyboard.press('ArrowRight')
  await expect(monitor.locator('#current-preview h1')).toHaveText('三步')
  await monitor.locator('#tool-l').click()
  await expect(page.locator('.ink')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.locator('.ink')).toBeHidden()
  await monitor.getByRole('button',{name:'暂停计时'}).click()
  const download = monitor.waitForEvent('download')
  await monitor.getByRole('button',{name:'保存排练'}).click()
  const data = JSON.parse(readFileSync(await (await download).path(),'utf8'))
  expect(data.页面).toHaveLength(4)
  expect(data.总预算秒).toBe(120)
  await monitor.close()
  const second = page.waitForEvent('popup')
  await page.keyboard.press('s')
  await expect((await second).locator('#current-preview h1')).toHaveText('三步')
  expect(errors).toEqual([])
  check()
})

test('长稿按可见范围分配画布，纵向轻扫与图形工具互不抢占', async ({ page }) => {
  const input = test.info().outputPath('long.json')
  const output = test.info().outputPath('long.html')
  const deck = {
    title: '长稿', style: 'keynote', motion:'none',
    slides: Array.from({length:200},(_,i)=>({
      title:'机制示意 ' + (i+1), layout:'scene', scene:'timeline-reveal',
      nodes:['目标','路径','结论'], lead:'说明'
    }))
  }
  writeFileSync(input, JSON.stringify(deck))
  execFileSync('python3',[join(skill,'scripts/build.py'),input,output])
  await page.setViewportSize({width:390,height:844})
  await page.setContent(readFileSync(output,'utf8'))
  await page.locator('main').evaluate(el => {
    for (const [type,y] of [['touchstart',355],['touchend',245]] as const) {
      const point = new Touch({identifier:1,target:el,clientX:188,clientY:y})
      el.dispatchEvent(new TouchEvent(type,{touches:type==='touchstart'?[point]:[],changedTouches:[point],bubbles:true}))
    }
  })
  await expect(page.locator('#position')).toHaveText('2/200')
  await page.keyboard.press('z')
  await page.mouse.move(195,400)
  await expect(page.locator('main section:visible')).toHaveCSS('transform',/matrix\(1.85/)
  await page.keyboard.press('v')
  await expect(page.locator('.ink')).toHaveCount(0)
  await page.keyboard.press('End')
  await expect(page.locator('#position')).toHaveText('200/200')
  await expect.poll(()=>page.locator('main canvas[width="2800"]').count()).toBeLessThan(15)
  await expect(page.locator('main section:last-child canvas')).toHaveAttribute('width','2800')
})
