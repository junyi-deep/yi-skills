import { expect, test } from '@playwright/test'

for (const framework of ['react', 'vue'] as const) {
  test.describe(framework, () => {
    test.beforeEach(async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' })
    })

    test('首次渲染即遵循系统和已保存的减少动效偏好', async ({ page }) => {
      const url =
        '/style-profiles/claude-desktop/templates/tool-app/pages/workspace/?framework=' + framework
      for (const saved of [false, true]) {
        if (saved) {
          await page.emulateMedia({ reducedMotion: 'no-preference' })
          await page.evaluate(() =>
            localStorage.setItem('yi-ui-playground', JSON.stringify({ motion: 'reduce' })),
          )
        }
        await page.goto(url)
        await expect(page.locator('html')).toHaveAttribute('data-motion', saved ? 'reduce' : 'system')
        await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
        const running = await page.evaluate(() =>
          document
            .getAnimations()
            .filter(
              (a) => a.playState === 'running' && Number(a.effect?.getTiming().duration) > 200,
            )
            .map((a) => (a.effect as KeyframeEffect)?.target?.tagName),
        )
        expect(running).toEqual([])
      }
    })

    test('项目内的对话与工作共享历史，切换项目后隔离，最近任务可排序', async ({ page }) => {
      await page.goto(
        '/style-profiles/chatgpt/templates/conversation/pages/workspace/?framework=' + framework,
      )
      const button = (name: string) => page.getByRole('button', { name, exact: true })
      const project = button('产品调研')
      await project.hover()
      await expect(page.getByRole('tooltip')).toContainText('产品调研')
      await project.click()
      await button('工作').click()
      const input = page.getByRole('textbox', { name: '输入任务' })
      await input.fill('比较同类产品')
      await input.press('Enter')
      await expect(page.getByRole('status')).toContainText('回复已完成')
      const history = page.getByRole('button', { name: /比较同类产品/ }).first()
      await expect(history).toBeVisible()
      await button('开发计划').click()
      await expect(history).toHaveCount(0)
      await button('退出项目').click()
      await expect(history).toBeVisible()
      await button('筛选最近任务').click()
      await page.getByRole('menuitemradio', { name: '按标题排序' }).click()
      await button('筛选最近任务').click()
      await expect(page.getByRole('menuitemradio', { name: '按标题排序' })).toHaveAttribute(
        'aria-checked',
        'true',
      )
      await page.keyboard.press('Escape')
      await page.reload()
      await project.click()
      await history.click()
      await expect(page.getByLabel('任务消息')).toContainText('比较同类产品')
      await expect(button('工作')).toHaveAttribute('aria-pressed', 'true')
    })

    test('最近会话可置顶、取消置顶和按时间筛选，资料库与探索支持键盘访问', async ({ page }) => {
      await page.goto(
        '/style-profiles/claude-desktop/templates/tool-app/pages/workspace/?framework=' + framework,
      )
      const button = (name: string) => page.getByRole('button', { name, exact: true })
      const note = button('界面评审笔记')
      await note.hover()
      const more = button('更多操作：界面评审笔记')
      await more.hover()
      await expect(page.getByRole('tooltip')).toHaveText(/更多|操作/)
      await more.click()
      await page.getByRole('menuitem', { name: '置顶', exact: true }).click()
      const pinned = page.getByRole('region', { name: '已置顶' })
      await expect(pinned).toContainText('界面评审笔记')
      await page.mouse.move(700, 100)
      await note.focus()
      await expect(more).toBeVisible()
      await page.keyboard.press('Tab')
      await expect(more).toBeFocused()
      await expect(page.getByRole('tooltip')).toHaveText(/更多|操作/)
      await more.press('Enter')
      await page.getByRole('menuitem', { name: '取消置顶' }).click()
      await expect(pinned).toBeHidden()
      await button('最近会话').hover()
      await button('筛选最近会话').click()
      await page.getByRole('menuitemradio', { name: '全部时间' }).click()
      await expect(button('发布检查表')).toBeVisible()
      const library = button('资料库')
      await library.press('Enter')
      const dialog = page.getByRole('dialog', { name: '资料库' })
      await expect(dialog.getByRole('tab', { name: '全部会话' })).toBeVisible()
      await dialog.getByRole('tab', { name: '项目' }).click()
      await expect(dialog).toContainText('阅读笔记')
      await page.keyboard.press('Escape')
      await expect(dialog).toBeHidden()
      await expect(library).toBeFocused()
      await button('探索').click()
      await page
        .getByRole('dialog', { name: '探索' })
        .getByRole('button', { name: /起草演示稿/ })
        .click()
      await expect(page.getByRole('textbox', { name: '输入消息' })).toHaveValue(/演示稿/)
    })
  })
}
