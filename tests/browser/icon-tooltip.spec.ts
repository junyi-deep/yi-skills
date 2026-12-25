import { expect, test } from '@playwright/test'

const claude = '/style-profiles/claude-desktop/templates/tool-app/pages/'
const chatgpt = '/style-profiles/chatgpt/templates/conversation/pages/'
const site = '/style-profiles/claude-desktop/templates/website/pages/'

for (const framework of ['react', 'vue'] as const) {
  test.describe(framework, () => {
    for (const path of [
      claude + 'workspace/',
      claude + 'components/',
      chatgpt + 'workspace/',
      chatgpt + 'settings/',
      chatgpt + 'focus/',
      site + 'home/',
      site + 'guide/',
    ]) {
      test(`所有常驻图标操作均有可读气泡 ${path}`, async ({ page }) => {
        await page.goto(path + '?framework=' + framework)
        await page.locator('#root :is(button,a:not(.sr-only)):visible').first().waitFor()
        const actions = await page
          .locator('button:has(svg), a[href]:has(svg), summary, [data-tip]')
          .all()
        const bubble = page.getByRole('tooltip')
        let checked = 0
        for (const action of actions) {
          if (!(await action.isVisible())) continue
          await expect(action).not.toHaveAttribute('title', /.+/)
          await action.hover()
          await expect(bubble).toBeInViewport({ ratio: 1 })
          await expect(bubble).toHaveText(/\S+/)
          await page.keyboard.press('Escape')
          await expect(bubble).toBeHidden()
          checked++
        }
        expect(checked).toBeGreaterThan(0)
      })
    }

    test('320px 深色下图标气泡随动作更新并在浮层中可阅读', async ({ page }) => {
      await page.setViewportSize({ width: 320, height: 780 })
      await page.emulateMedia({ colorScheme: 'dark', reducedMotion: 'reduce' })
      await page.goto(chatgpt + 'workspace/' + '?framework=' + framework)
      const bubble = page.getByRole('tooltip')
      const rail = page.getByRole('button', { name: '侧栏', exact: true })
      await rail.hover()
      await expect(bubble).toHaveText('展开侧栏')
      await expect(bubble).toBeInViewport({ ratio: 1 })
      await expect(bubble).toHaveCSS('animation-name', 'none')
      await bubble.hover()
      await expect(bubble).toBeVisible()
      await page.mouse.move(160, 350)
      await expect(bubble).toBeHidden()

      await page.keyboard.press('Control+k')
      const dialog = page.getByRole('dialog')
      const search = dialog.getByRole('searchbox')
      await search.fill('待清空')
      const clear = dialog.getByRole('button', { name: '清空搜索' })
      await clear.hover()
      await expect(bubble).toHaveText('清空搜索')
      await clear.click()
      await expect(search).toBeFocused()
      await expect(search).toHaveValue('')
      await expect(clear).toBeHidden()
      const close = dialog.getByRole('button', { name: '关闭', exact: true })
      await close.hover()
      await expect(bubble).toHaveText('关闭')
      await expect(bubble).toBeInViewport({ ratio: 1 })
      await bubble.hover()
      await expect(bubble).toBeVisible()
      await page.keyboard.press('Escape')
      await expect(bubble).toBeHidden()
      await expect(page.getByRole('dialog')).toBeHidden()

      await page.locator('.usage-button').click()
      const settings = page.getByRole('link', { name: '工作台设置' })
      await settings.hover()
      await expect(bubble).toHaveText('工作台设置')
      await expect(bubble).toBeInViewport({ ratio: 1 })
      await settings.click()
      await expect(page.getByRole('heading', { name: '工作台设置' })).toBeVisible()
      const theme = page.locator('#theme')
      await theme.press('ArrowDown')
      await expect(page.getByRole('menuitemradio', { name: '跟随系统' })).toBeFocused()
      await page.keyboard.press('End')
      await expect(page.getByRole('menuitemradio', { name: '深色' })).toBeFocused()
      await expect(bubble).toHaveText('深色')
      await page.keyboard.press('Escape')
      await expect(theme).toBeFocused()
      await expect(theme).toHaveAccessibleName('颜色主题 跟随系统')
    })

    test('键盘关闭菜单后，焦点回到触发按钮并恢复气泡', async ({ page }) => {
      const errors: string[] = []
      page.on('pageerror', (error) => errors.push(error.message))
      await page.goto(chatgpt + 'settings/' + '?framework=' + framework)
      const theme = page.locator('#theme')
      const bubble = page.getByRole('tooltip')
      await theme.press('ArrowDown')
      await expect(page.getByRole('menuitemradio', { name: '跟随系统' })).toBeFocused()
      await expect(bubble).toHaveText('跟随系统')
      await page.keyboard.press('Escape')
      await expect(theme).toBeFocused()
      await expect(bubble).toHaveText('更改颜色主题')
      await expect(theme).toHaveAccessibleDescription('更改颜色主题')
      expect(errors).toEqual([])
    })

    test('动态附件、发送、停止和复制均提供对应动作提示', async ({ page }) => {
      await page.goto(chatgpt + 'workspace/' + '?framework=' + framework)
      const bubble = page.getByRole('tooltip')
      const send = page.getByRole('button', { name: '发送', exact: true })
      await send.hover()
      await expect(bubble).toHaveText('输入任务或添加附件后发送')
      await page
        .locator('input[type=file]')
        .setInputFiles({ name: '材料.txt', mimeType: 'text/plain', buffer: Buffer.from('材料') })
      const attachment = page.getByRole('button', { name: '移除附件 材料.txt' })
      await attachment.hover()
      await expect(bubble).toHaveText('移除附件')
      await expect(attachment).toHaveAccessibleName('移除附件 材料.txt')
      await attachment.click()
      await expect(bubble).toBeHidden()
      const input = page.getByLabel('输入任务')
      await input.fill('检查提示')
      await send.hover()
      await expect(bubble).toHaveText('发送（回车）')
      await input.press('Enter')
      await page.getByRole('button', { name: '停止回复' }).hover()
      await expect(bubble).toHaveText('停止回复')
      await expect(page.getByText('回复已完成')).toBeVisible()
      await expect(bubble).toHaveText('输入任务或添加附件后发送')
      await page.getByRole('button', { name: '复制回复' }).hover()
      await expect(bubble).toHaveText('复制回复')
      await page.getByRole('button', { name: /检查提示/ }).hover()
      await expect(bubble).toHaveText('打开历史任务：检查提示')
    })

    test('官网折叠箭头的气泡随展开状态变化', async ({ page }) => {
      await page.goto(site + 'guide/' + '?framework=' + framework)
      const entry = page.locator('[data-slot=accordion-trigger]').first()
      const bubble = page.getByRole('tooltip')
      await entry.hover()
      await expect(bubble).toHaveText('展开：选择项目和示例任务')
      await entry.click()
      await page.mouse.move(0, 0)
      await entry.hover()
      await expect(bubble).toHaveText('收起：选择项目和示例任务')
    })
  })
}
