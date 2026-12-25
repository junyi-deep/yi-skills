import { expect, test } from '@playwright/test'

const url = '/style-profiles/claude-desktop/templates/tool-app/pages/components/'
for (const framework of ['react', 'vue'] as const) {
  test.describe(framework, () => {
    for (const [name, width, height] of [
      ['桌面', 1440, 970],
      ['平板', 820, 1180],
      ['手机', 390, 844],
    ] as const) {
      test(`${name} 支持两种主题且页面不会横向溢出`, async ({ page }) => {
        await page.setViewportSize({ width, height })
        await page.emulateMedia({ colorScheme: 'light' })
        await page.goto(url + '?framework=' + framework)
        await expect(page.getByRole('heading', { level: 1 })).toHaveText('设计预览')
        await expect(page.locator('html')).toHaveAttribute('lang', 'zh-CN')
        await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
        if (width <= 570) {
          await page.getByRole('button', { name: '菜单' }).click()
          await page.getByRole('dialog').getByRole('link', { name: '设计基础' }).click()
          await expect(page).toHaveURL(/#foundations$/)
        }
        await page.getByRole('button', { name: '深色主题' }).click()
        await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
        await expect(page.getByRole('button', { name: /复制背景色值 #262624/ })).toBeVisible()
        await page.reload()
        await expect(page.getByRole('button', { name: '深色主题' })).toHaveAttribute(
          'aria-pressed',
          'true',
        )
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
          width,
        )
      })
    }

    test('通过键盘选择布局后更新预览，并在保存和重载后保留设置', async ({ page }) => {
      await page.goto(url + '?framework=' + framework)
      const combo = page.getByRole('combobox', { name: '默认布局' })
      await page.getByLabel('工作区名称').focus()
      await page.keyboard.press('Tab')
      await expect(combo).toBeFocused()
      expect(await combo.evaluate((el) => getComputedStyle(el).outlineStyle)).toBe('solid')
      await combo.fill('列表')
      await combo.press('ArrowDown')
      await combo.dispatchEvent('keydown', { key: 'Enter', isComposing: true })
      await expect(combo).toHaveValue('列表')
      await combo.press('Enter')
      await expect(combo).toHaveValue('列表与详情')
      await expect(page.locator('#layout-summary')).toContainText('列表与详情面板')
      await page.getByText('高级设置', { exact: true }).click()
      await page.getByRole('checkbox', { name: '打开时恢复上次视图' }).uncheck()
      await page.getByRole('button', { name: '保存工作区' }).click()
      await expect(page.locator('#save-status')).toHaveText('已保存到此浏览器')
      await page.reload()
      await expect(combo).toHaveValue('列表与详情')
      await page.getByText('高级设置', { exact: true }).click()
      await expect(page.getByRole('checkbox', { name: '打开时恢复上次视图' })).not.toBeChecked()
      await combo.fill('不存在的布局')
      await page.getByRole('button', { name: '保存工作区' }).click()
      await expect(combo).toHaveAttribute('aria-invalid', 'true')
    })

    test('旧版保存的布局可以用中文显示并重新保存', async ({ page }) => {
      await page.addInitScript(() => {
        localStorage.setItem(
          'yi-ui-playground',
          JSON.stringify({
            workspace: { name: '已有工作区', layout: 'Master detail', restore: false },
          }),
        )
      })
      await page.goto(url + '?framework=' + framework)
      await expect(page.getByLabel('工作区名称')).toHaveValue('已有工作区')
      await expect(page.getByRole('combobox', { name: '默认布局' })).toHaveValue('列表与详情')
      await expect(page.locator('#diagram')).toHaveAttribute('data-layout', 'master-detail')
      await page.getByRole('button', { name: '保存工作区' }).click()
      expect(
        await page.evaluate(
          () => JSON.parse(localStorage.getItem('yi-ui-playground') ?? '{}').workspace.layout,
        ),
      ).toBe('master-detail')
    })

    test('布局浮层、对话框、章节搜索和通知可正常使用', async ({ page }) => {
      await page.goto(url + '?framework=' + framework)
      await page.getByRole('button', { name: '布局说明' }).click()
      await expect(page.locator('#layout-help')).toBeVisible()
      await page.keyboard.press('Escape')
      await expect(page.locator('#layout-help')).toBeHidden()
      const reset = page.getByRole('button', { name: '重置', exact: true })
      await reset.click()
      await expect(page.getByRole('button', { name: '取消', exact: true })).toBeFocused()
      await page.keyboard.press('Escape')
      await expect(reset).toBeFocused()
      await reset.click()
      await page.getByRole('button', { name: '确认重置' }).click()
      await expect(page.locator('#toast')).toHaveText('工作区设置已重置')
      await page.keyboard.press('Control+k')
      await page.getByRole('searchbox').fill('反馈')
      await page
        .getByRole('searchbox')
        .dispatchEvent('keydown', { key: 'Enter', isComposing: true })
      await expect(page.getByRole('searchbox')).toBeVisible()
      await page.getByRole('searchbox').press('Enter')
      await expect(page).toHaveURL(/#feedback$/)
      const secondary = page.getByRole('button', { name: '次要操作', exact: true })
      await secondary.hover()
      await expect(secondary).toBeEnabled()
      await secondary.click()
      await expect(page.locator('#toast')).toHaveText('已执行次要操作')
      await expect(page.getByRole('button', { name: '已禁用', exact: true })).toBeDisabled()
      await page.getByLabel('工作区网址').fill('https://example.test/workspace')
      await expect(page.getByLabel('工作区网址')).toHaveAttribute('aria-invalid', 'false')
      await expect(page.locator('#example-error')).toBeHidden()
    })

    test('显示加载、失败和恢复状态，并遵循减少动效设置', async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' })
      await page.goto(url + '?framework=' + framework)
      const fail = page.getByRole('button', { name: '模拟失败' })
      await expect(fail).toBeHidden()
      await page.getByText('请求测试选项', { exact: true }).press('Enter')
      await fail.click()
      const request = page.getByRole('button', { name: '发起请求' })
      await expect(request).toBeDisabled()
      await expect(page.locator('#request-status')).toHaveText('正在加载工作区…')
      await expect(page.locator('#request-status use')).toHaveAttribute('href', /#yi-icon-loading$/)
      await expect(page.locator('#request-status svg')).toHaveCSS('animation-name', 'none')
      await expect(page.locator('#request-status')).toContainText('请重新发起请求')
      await expect(page.locator('#request-status use')).toHaveAttribute('href', /#yi-icon-warning$/)
      await expect(page.locator('#request-status span')).toHaveCSS('clip-path', 'none')
      await request.click()
      await expect(page.locator('#request-status')).toHaveText('工作区已加载。')
      await expect(page.locator('#request-status use')).toHaveAttribute('href', /#yi-icon-check$/)
      await expect(page.locator('#request-status span')).toHaveCSS('clip-path', 'inset(50%)')
      await page.getByRole('button', { name: '显示活动' }).click()
      await expect(page.locator('#motion-panel')).toBeVisible()
      expect(
        await page
          .locator('#motion-panel')
          .evaluate((el) => getComputedStyle(el).animationDuration),
      ).toBe('0s')
    })

    test(`工作区支持从创建入口起草、管理附件和切换布局`, async ({ page }) => {
      await page.goto(url.replace('/components/', '/workspace/') + '?framework=' + framework)
      const create = page.getByRole('button', { name: '创建', exact: true })
      await create.focus()
      await expect(page.getByRole('tooltip')).toHaveText('创建文档、演示稿或网页')
      await create.press('Enter')
      const slides = page.getByRole('button', { name: '演示稿', exact: true })
      await slides.hover()
      await expect(page.getByRole('tooltip')).toHaveText('起草演示稿任务')
      await slides.click()
      const prompt = page.getByRole('textbox', { name: '输入消息' })
      await expect(prompt).toBeFocused()
      await expect(prompt).toHaveValue(/演示稿大纲/)
      await expect(create).toHaveAttribute('aria-expanded', 'false')
      await page.getByRole('button', { name: '添加', exact: true }).click()
      const chooser = page.waitForEvent('filechooser')
      await page.getByRole('menuitem', { name: '添加文件或照片' }).click()
      await (
        await chooser
      ).setFiles({ name: '提纲.md', mimeType: 'text/markdown', buffer: Buffer.from('摘要') })
      const remove = page.getByRole('button', { name: '移除附件 提纲.md' })
      await remove.hover()
      await expect(page.getByRole('tooltip')).toHaveText('移除附件 提纲.md')
      await remove.click()
      await expect(remove).toHaveCount(0)
      await expect(prompt).toHaveValue(/演示稿大纲/)
      await page.getByRole('link', { name: '组件预览' }).click()
      await expect(page).toHaveURL(new RegExp('/components/\\?framework=' + framework))
      const combo = page.getByRole('combobox', { name: '默认布局' })
      await combo.click()
      await page.getByRole('option', { name: '设置', exact: true }).click()
      await expect(combo).toHaveValue('设置')
      await expect(page.locator('#diagram')).toHaveAttribute('data-layout', 'settings')
    })
  })
}
