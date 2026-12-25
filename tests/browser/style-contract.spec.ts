import { expect, test, type Page } from '@playwright/test'
import { execFileSync } from 'node:child_process'

const chat = '/style-profiles/chatgpt/templates/conversation/pages/'
const tool = '/style-profiles/claude-desktop/templates/tool-app/pages/'
const website = '/style-profiles/claude-desktop/templates/website/pages/'

async function role(page: Page, selector: string, property: string, token: string) {
  const expected = await page.evaluate(name => {
    const sample = document.createElement('span')
    sample.style.color = 'var(--yi-' + name + ')'
    document.body.append(sample)
    const value = getComputedStyle(sample).color
    sample.remove()
    return value
  }, token)
  await expect(page.locator(selector)).toHaveCSS(property, expected)
}

for (const theme of ['light', 'dark'] as const) {
  for (const id of ['chatgpt', 'claude-desktop']) {
    test(id + ' 的 ' + theme + ' 模板与风格档案一致', async ({ page }) => {
      const profile = JSON.parse(execFileSync('python3', [
        'plugins/yi-ui/scripts/yi_ui.py', 'style', 'show', 'builtin:' + id,
      ], { encoding: 'utf8' }))
      const isChat = id === 'chatgpt'
      const pages = isChat
        ? [chat + 'settings/', chat + 'focus/', chat + 'workspace/']
        : [website + 'home/', website + 'guide/', tool + 'components/', tool + 'workspace/']
      await page.emulateMedia({ colorScheme: theme, reducedMotion: 'reduce' })
      await page.setViewportSize({ width: 1440, height: 900 })
      for (const url of pages) {
        await page.goto(url)
        await expect(page.locator('html')).toHaveAttribute('data-theme', theme)
        const expected = { ...profile.colors[theme], ...profile.tokens }
        const actual = await page.evaluate(keys => {
          const style = getComputedStyle(document.documentElement)
          return Object.fromEntries(keys.map(key => [key, style.getPropertyValue('--yi-' + key).trim()]))
        }, Object.keys(expected))
        expect(actual, url).toEqual(expected)
        await role(page, 'body', 'background-color', 'canvas')
        await role(page, 'body', 'color', 'ink')
      }
      const send = isChat ? '.compose-send' : '.send'
      const composer = isChat ? '.compose' : '.composer'
      await role(page, isChat ? '.sidebar' : '.rail', 'background-color', 'rail')
      await page.locator('textarea').fill('核对发送状态')
      await role(page, send, 'background-color', 'accent')
      await role(page, send, 'color', 'on-accent')
      await role(page, composer, 'outline-color', 'focus')
      await expect(page.locator(composer)).toHaveCSS('outline-width', '2px')
      await expect(page.locator(composer)).toHaveCSS('border-radius', profile.tokens[isChat ? 'radius-compact' : 'radius-composer'])
      await role(page, isChat ? '[data-mode=chat]' : '.item.current', 'background-color', 'accent-soft')
      const other = isChat ? '[data-mode=work]' : '[data-topic="阅读笔记"]'
      await page.locator(other).hover()
      await role(page, other, 'background-color', 'hover')
      await page.mouse.down()
      await expect(page.locator(other)).toHaveCSS('transform', 'none')
      await page.mouse.up()
      await page.keyboard.press('Control+k')
      await role(page, '[role=dialog]', 'background-color', 'panel')
      await expect(page.locator('[role=dialog]')).toHaveCSS('border-radius', profile.tokens['radius-dialog'])
      await expect(page.locator('[role=dialog]')).toHaveCSS('transition-duration', /^(0s,?\s*)+$/)
    })
  }
}

for (const framework of ['react', 'vue']) {
  test(`触控布局的主要操作和模式切换目标至少为 44px · ${framework}`, async ({ browser }) => {
    const context = await browser.newContext({ hasTouch: true, viewport: { width: 1024, height: 820 } })
    const page = await context.newPage()
    try {
      for (const path of [chat + 'workspace/', tool + 'workspace/', tool + 'components/', website + 'home/']) {
        await page.goto(path + '?framework=' + framework)
        const controls = page.locator('#root :is(button, .rail a, .site-header a):visible')
        await controls.first().waitFor()
        // 入场位移中的分数像素会使 44px 临时读作 43.999985px。检查静止后的实际命中区域。
        const small = await controls.evaluateAll(async (items) => {
          await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))
          const finite = document.getAnimations().filter(animation =>
            Number.isFinite(animation.effect?.getComputedTiming().endTime))
          await Promise.allSettled(finite.map(animation => animation.finished))
          return items.flatMap(el => {
            const { width, height } = el.getBoundingClientRect()
            const name = el.getAttribute('aria-label') || el.id || el.textContent?.trim()
            return width < 44 || height < 44 ? [{ name, width, height }] : []
          })
        })
        expect(small, path).toEqual([])
      }
    } finally {
      await context.close()
    }
  })
}

test('拾页无法保存主题时保留原设置和选中值', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' })
  await page.addInitScript(() => { Storage.prototype.setItem = () => { throw new DOMException('不可用') } })
  await page.goto(tool + 'components/')
  await page.locator('#theme-toggle').click()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
  await expect(page.locator('#theme-system')).toBeChecked()
  await expect(page.locator('#toast')).toContainText('保存失败')
})
