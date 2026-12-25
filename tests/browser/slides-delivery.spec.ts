import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { expect, test } from '@playwright/test'

const skill = resolve('plugins/yi-slides/skills/yi-slides')
const run = (script:string,...args:string[]) => execFileSync('python3',[join(skill,'scripts',script+'.py'), ...args],{encoding:'utf8'})
test('全部版式可离线浏览，窄屏与宽屏均不溢出', async ({page},info)=>{
  const path = info.outputPath('gallery.html')
  run('templates','--gallery','-o',path)
  await page.context().setOffline(true)
  await page.goto(pathToFileURL(path).href)
  await expect(page.locator('.slide-pick')).toHaveCount(33)
  await page.keyboard.press('Escape')
  for (const [width,height] of [[1440,900],[360,780]]) {
    await page.setViewportSize({width,height})
    expect(await page.evaluate('window.yiSlides.audit()')).toEqual([])
  }
})

test('浏览器保存末步的单张 PNG 和多页压缩包，原位置不变',async ({page},info)=>{
  const target = info.outputPath('show.html')
  run('build',join(skill,'examples/keynote.json'),target,'--audience')
  await page.context().setOffline(true)
  await page.goto(pathToFileURL(target).href)
  await page.locator('#more').click()
  await page.getByRole('button',{name:'导出与打印'}).click()
  for (const [label,file] of [['当前页 PNG','01.png'],['全部页面 PNG','全部.zip']]) {
    const download = page.waitForEvent('download')
    await page.getByRole('button',{name:label}).click()
    await (await download).saveAs(info.outputPath(file))
  }
  const single = readFileSync(info.outputPath('01.png'))
  expect(single.readUInt32BE(16)).toBe(1600)
  expect(single.readUInt32BE(20)).toBe(900)
  execFileSync('python3',['-c','import zipfile,sys; f=zipfile.ZipFile(sys.argv[1]); assert len(f.namelist())==5 and f.testzip() is None',info.outputPath('全部.zip')])
  await page.keyboard.press('Escape')
  await expect(page.locator('#position')).toHaveText('1/5')
})

test('演示文稿经可编辑 PowerPoint 重建，分色标题、表格数值、图表和映射仍在', async ({page},info)=>{
  test.setTimeout(90000)
  const target = info.outputPath('原稿.pptx')
  const out = info.outputPath('重建')
  run('export',join(skill,'examples/insight-a.json'),target,'--format','editable')
  run('import_pptx',target,out,'--brand')
  const deck = JSON.parse(readFileSync(join(out,'deck.json'),'utf8'))
  expect(deck.slides[0].title.replaceAll(' ','')).toContain('上下文缩减75%')
  expect(JSON.stringify(deck)).toContain('工具输出')
  expect(JSON.stringify(deck)).toContain('图表数据')
  const mapping = JSON.parse(readFileSync(join(out,'import-report.json'),'utf8')).mapping
  expect(mapping[0].slides).toHaveLength(deck.slides.length)
  run('build',join(out,'deck.json'),join(out,'new.html'))
  await page.context().setOffline(true)
  await page.goto(pathToFileURL(join(out,'new.html')).href)
  expect(await page.evaluate('window.yiSlides.audit()')).toEqual([])
})
