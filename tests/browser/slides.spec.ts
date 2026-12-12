import { execFileSync, spawnSync } from 'node:child_process'
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { expect, test, type Page } from '@playwright/test'

const skill = 'plugins/yi-slides/skills/yi-slides'
const builder = join(skill, 'scripts/build.py')

function compile(source: string, output: string) {
  execFileSync('python3', [builder, source, output])
  return readFileSync(output, 'utf8')
}

async function present(page: Page, style: string) {
  const requests: string[] = []
  const errors: string[] = []
  page.on('request', request => requests.push(request.url()))
  page.on('pageerror', error => errors.push(error.message))
  await page.context().setOffline(true)
  await page.emulateMedia({ colorScheme: 'dark', reducedMotion: 'no-preference' })
  await page.setContent(compile(join(skill, 'examples', style + '.json'), test.info().outputPath('deck.html')))
  await expect(page.locator('html')).toHaveCSS('color-scheme', 'light')
  return async () => {
    expect(await page.evaluate('window.yiSlides.audit()')).toEqual([])
    expect(requests).toEqual([])
    expect(errors).toEqual([])
  }
}

test('发布会演示可离线分步、回退、重播并服从系统动效偏好', async ({ page }) => {
  const check = await present(page, 'keynote')
  const position = page.locator('#position')
  expect(await page.locator('canvas').evaluate((c: HTMLCanvasElement) =>
    c.getContext('2d')!.getImageData(0, 0, c.width, c.height).data.some(value => value > 0))).toBe(true)
  await page.keyboard.press('n')
  await expect(page.getByRole('dialog')).toContainText('交期')
  await page.keyboard.press('Escape')
  await expect(page.locator('dialog')).toBeHidden()
  await page.keyboard.press('ArrowRight')
  await expect(position).toHaveText('2/5')
  await expect(page.locator('.hero-value:visible')).toHaveText('75%')
  await page.keyboard.press('Space')
  await expect(position).toHaveText('3/5 · 1/3')
  await page.keyboard.press('ArrowRight')
  await expect(page.locator('main .tile:visible')).toHaveCount(2)
  await page.keyboard.press('r')
  await expect(page.locator('main .tile:visible')).toHaveCount(1)
  await page.keyboard.press('End')
  await expect(page.locator('#next')).toBeDisabled()
  await page.keyboard.press('ArrowLeft')
  await page.keyboard.press('ArrowLeft')
  await expect(position).toHaveText('3/5 · 3/3')
  await page.keyboard.press('ArrowLeft')
  await expect(page.locator('main .tile:visible')).toHaveCount(2)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect(page.locator('#motion')).toBeDisabled()
  await page.keyboard.press('Home')
  await expect(page.locator('#previous')).toBeDisabled()
  expect(await page.evaluate(() => document.getAnimations().length)).toBe(0)
  await check()
})

test('图表分类配色、动画、跨页重排与小屏聚焦', async ({ page }) => {
  const check = await present(page, 'insight')
  const current = page.locator('section:not([hidden])')
  const colors = () => current.locator('em').evaluateAll(bars => bars.map(el => getComputedStyle(el).backgroundColor))
  const initial = await colors()
  expect(new Set(initial).size).toBe(4)
  await expect(current.locator('.arc')).toHaveCSS('stroke', initial[0])
  const keys = await page.evaluate(() => {
    document.querySelector<HTMLButtonElement>('#replay')!.click()
    const animations = document.getAnimations().map(a => (a.effect as KeyframeEffect).getKeyframes()[0])
    document.querySelector<HTMLButtonElement>('#next')!.click()
    const card = document.querySelector('section:not([hidden]) [data-key="before"]')!
    return {
      masked: animations.some(k => k.clipPath),
      drawn: animations.some(k => k.strokeDashoffset),
      moved: (card.getAnimations()[0].effect as KeyframeEffect).getKeyframes()[0].transform,
    }
  })
  expect(keys).toMatchObject({ masked: true, drawn: true, moved: expect.stringMatching(/translate.*scale/) })
  expect(await colors()).toEqual(initial)
  await page.keyboard.press('m')
  await page.keyboard.press('ArrowRight')
  await expect(current.locator('.tile:visible')).toHaveCount(9)
  expect(await page.evaluate(() => document.getAnimations().length)).toBe(0)
  for (const [width, height] of [[1440, 900], [844, 390], [360, 780]]) {
    await page.setViewportSize({ width, height })
    await expect(page.locator('#full')).toBeInViewport()
    await check()
  }
  const button = page.getByRole('button', { name: '放大：压缩前的内容构成' })
  await button.click()
  const modal = page.getByRole('dialog')
  await expect(modal).toContainText('80K')
  expect(await modal.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true)
  await page.keyboard.press('Escape')
  await expect(button).toBeFocused()
  await page.emulateMedia({ media: 'print' })
  await expect(page.locator('section:visible')).toHaveCount(3)
  await expect(page.locator('nav')).toBeHidden()
})

test('图片内嵌，纯文本转义，检测过长内容，拒绝覆盖', async ({ page }, info) => {
  const input = info.outputPath('slide.json')
  const output = info.outputPath('slide.html')
  const title = '</title><script>window.injected = true</script>'
  writeFileSync(info.outputPath('pixel.png'), Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=', 'base64'))
  writeFileSync(input, JSON.stringify({ title, style: 'keynote', slides: [
    { layout: 'image', title: '插图', lead: title, image: 'pixel.png', alt: '示意图' },
    { title: '过长标题'.repeat(70), lead: '需要拆页' },
  ] }))
  await page.setContent(compile(input, output))
  expect(await page.title()).toBe(title)
  await expect(page.locator('img')).toHaveAttribute('src', /^data:image\/png;base64,/)
  expect(await page.evaluate('window.injected')).toBeUndefined()
  expect(await page.evaluate('window.yiSlides.audit().map(issue => issue.page)')).toEqual(expect.arrayContaining([2]))
  expect(spawnSync('python3', [builder, input, output], { encoding: 'utf8' }).stderr).toContain('已存在')
})

test('拦截不支持的配色、重复标识、缺失步骤与外部资源', ({}, info) => {
  const path = info.outputPath('invalid.json')
  const card = { title: '指标', body: '说明', key: 'id' }
  const deck = { title: '测试', style: 'insight' }
  const slide = { title: '标题', lead: '说明' }
  for (const [input, error] of [
    [{ ...deck, slides: [], colors: { A: 'url(https://example.com)' } }, '图表颜色'],
    [{ ...deck, slides: [{ ...slide, rows: [{ cards: [card, card] }] }] }, '唯一'],
    [{ ...deck, slides: [{ ...slide, rows: [{ cards: [{ ...card, step: 2 }] }] }] }, '连续编号'],
    [{ ...deck, style: 'keynote', slides: [{ ...slide, layout: 'image', image: '../private.png', alt: '示意图' }] }, '目录内'],
  ] as const) {
    writeFileSync(path, JSON.stringify(input))
    expect(spawnSync('python3', [builder, path, info.outputPath('out.html')], { encoding: 'utf8' }).stderr).toContain(error)
  }
})
