import { expect, test, type Page } from '@playwright/test'

async function switchApp(page: Page, name: 'ChatGPT' | 'Codex') {
  await page.getByRole('button', { name: '切换应用' }).click()
  await page.getByRole('menuitemradio', { name }).click()
}

const claude = '/style-profiles/claude-desktop/templates/tool-app/pages/workspace/'
const chatgpt = '/style-profiles/chatgpt/templates/conversation/pages/'
const site = '/style-profiles/claude-desktop/templates/website/pages/'

for (const framework of ['react', 'vue'] as const) {
  test.describe(framework, () => {
    test('工具工作区可用键盘切换回复方式并恢复焦点', async ({ page }) => {
      await page.goto(claude + '?framework=' + framework)
      await page.getByRole('button', { name: '均衡' }).press('ArrowDown')
      const menu = page.getByRole('menu', { name: '回复方式' })
      await expect(menu.getByRole('menuitemradio', { name: /均衡/ })).toBeFocused()
      await page.keyboard.press('End')
      await expect(menu.getByRole('menuitemradio', { name: /深入/ })).toBeFocused()
      await page.keyboard.press('Enter')
      const selected = page.getByRole('button', { name: '深入' })
      await expect(selected).toBeFocused()
      await expect(menu).toBeHidden()
      await expect(page.getByRole('status')).toHaveText('已切换回复方式：深入')
      await selected.click()
      await expect(menu).toBeVisible()
      await page.keyboard.press('Escape')
      await expect(menu).toBeHidden()
      await expect(selected).toBeFocused()
      await page.getByRole('button', { name: '为项目列出下一步' }).click()
      await page.getByRole('textbox', { name: '输入消息' }).press('Enter')
      await expect(page.getByRole('button', { name: '停止回复' })).toBeEnabled()
      await expect(page.getByLabel('会话消息')).toContainText('缺失信息与可能的约束')
      await page.keyboard.press('Control+k')
      const search = page.getByRole('dialog', { name: '搜索会话' })
      await search.getByRole('searchbox').fill('评审')
      await search.getByRole('button', { name: '界面评审笔记' }).click()
      await expect(page.getByRole('heading', { level: 1 })).toHaveText('界面评审笔记')
      await expect(page.getByRole('textbox', { name: '输入消息' })).toBeFocused()
    })

    test('织语支持模式切换、停止回复和搜索已保存的任务', async ({ page }) => {
      await page.goto(chatgpt + 'workspace/' + '?framework=' + framework)
      await expect(page.getByRole('heading', { level: 1 })).toHaveText('今天想聊什么？')
      const work = page.getByRole('button', { name: '工作', exact: true })
      await work.click()
      await expect(work).toHaveAttribute('aria-pressed', 'true')
      await expect(page.getByRole('heading', { level: 1 })).toHaveText('今天要完成什么？')
      await page.getByRole('checkbox', { name: '核对材料与目标' }).click()
      await expect(page.locator('#plan-count')).toHaveText('1/3')
      await expect(page.locator('#plan-progress')).toHaveText('已完成 1 / 3 项')
      await work.press('ArrowRight')
      await expect(page.getByRole('button', { name: '切换应用' })).toContainText('Codex')
      const preview = page.getByText('查看空列表示例', { exact: true })
      await expect(page.locator('#snippet pre')).toBeHidden()
      await preview.press('Enter')
      await expect(page.locator('#snippet pre')).toBeVisible()
      await preview.press('Space')
      await expect(page.locator('#snippet pre')).toBeHidden()
      await page.getByRole('button', { name: '加入输入框' }).click()
      await expect(page.getByRole('textbox', { name: '输入任务' })).toHaveValue(/renderEmptyState/)
      await page.getByRole('button', { name: '定位一个样式回归' }).click()
      await page.getByRole('textbox', { name: '输入任务' }).press('Enter')
      await expect(page.getByRole('status').locator('use')).toHaveAttribute(
        'href',
        /#yi-icon-loading$/,
      )
      await page.getByRole('button', { name: '停止回复' }).click()
      await expect(page.getByRole('status')).toHaveText('已停止回复')
      await expect(page.getByRole('status').locator('use')).toHaveAttribute(
        'href',
        /#yi-icon-stop$/,
      )
      await page.reload()
      await switchApp(page, 'Codex')
      await page.keyboard.press('Control+k')
      const search = page.getByRole('dialog', { name: '搜索历史' })
      await search.getByRole('searchbox').fill('回归')
      await search.getByRole('button', { name: /定位一个样式回归/ }).click()
      await expect(
        page.getByLabel('任务消息').getByRole('paragraph').filter({ hasText: '定位一个样式回归' }),
      ).toBeVisible()
      await expect(page.getByRole('button', { name: '切换应用' })).toContainText('Codex')
    })

    test('专注页复用附件输入，并继承主题和减少动效设置', async ({ page }) => {
      await page.goto(chatgpt + 'settings/' + '?framework=' + framework)
      await page.getByRole('button', { name: /颜色主题/ }).click()
      await page.getByRole('menuitemradio', { name: '深色' }).click()
      await page.getByRole('button', { name: /动效/ }).click()
      await page.getByRole('menuitemradio', { name: '减少动效' }).click()
      await page.goto(chatgpt + 'focus/' + '?framework=' + framework)
      await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
      await expect(page.locator('html')).toHaveAttribute('data-motion', 'reduce')
      const help = page.getByRole('button', { name: '附件说明' })
      await expect(page.locator('#attachment-help')).toBeHidden()
      await help.press('Enter')
      await expect(page.locator('#attachment-help')).toBeVisible()
      await page.keyboard.press('Escape')
      await expect(help).toBeFocused()
      await expect(page.locator('#attachment-help')).toBeHidden()
      await page
        .locator('input[type=file]')
        .setInputFiles({ name: '笔记.txt', mimeType: 'text/plain', buffer: Buffer.from('示例') })
      await expect(page.getByRole('button', { name: '移除附件 笔记.txt' })).toBeVisible()
      await page.getByRole('button', { name: /发送/ }).click()
      await expect(page.getByLabel('示例回复')).toContainText('已记录所选附件的名称')
      await expect(page.getByRole('status')).toHaveText('回复已完成')
      await expect(page.getByRole('status').locator('use')).toHaveAttribute(
        'href',
        /#yi-icon-check$/,
      )
      await expect(page.getByRole('status').locator('svg')).toHaveCSS('animation-name', 'none')
    })

    for (const [name, path] of [
      ['拾页', claude],
      ['织语', chatgpt + 'workspace/'],
    ] as const) {
      test(name + '在手机上使用可收起的侧栏', async ({ page }) => {
        await page.setViewportSize({ width: 390, height: 840 })
        await page.goto(path + '?framework=' + framework)
        const toggle = page.getByRole('button', { name: '侧栏', exact: true })
        await expect(toggle).toHaveAttribute('aria-expanded', 'false')
        await toggle.click()
        await expect(toggle).toHaveAttribute('aria-expanded', 'true')
        await toggle.click()
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390)
      })
    }

    test('模板目录、官网首页和指南可以相互导航', async ({ page }) => {
      if (framework === 'react') {
        await page.goto('/style-profiles/')
        await page.getByRole('link', { name: /产品官网/ }).click()
        await expect(page).toHaveURL(site + 'home/')
      } else {
        await page.goto(site + 'home/' + '?framework=' + framework)
      }
      await expect(page.getByText('工作区使用本地演示数据，输入内容留在当前页面。')).toBeVisible()
      await page.getByRole('link', { name: '使用指南', exact: true }).click()
      await expect(page.locator('head script[src]')).toHaveAttribute(
        'src',
        new RegExp('/runtime/' + framework + '\\.js$'),
      )
      await expect(page.getByRole('link', { name: '使用指南', exact: true })).toHaveAttribute(
        'aria-current',
        'page',
      )
      const firstStep = page.getByText('选择项目和示例任务', { exact: true })
      await expect(firstStep).toHaveAttribute('aria-expanded', 'false')
      await firstStep.press('Enter')
      await page.getByText('选择回复方式', { exact: true }).press('Enter')
      await expect(firstStep).toHaveAttribute('aria-expanded', 'false')
      await expect(page.getByText('发送前，在输入区切换均衡、简洁或深入。')).toBeVisible()
    })

    test('用量双环、缺失状态和触屏入口共享数值语义', async ({ page }) => {
      await page.setViewportSize({ width: 360, height: 740 })
      await page.goto(chatgpt + 'workspace/' + '?framework=' + framework)
      const usage = page.getByRole('button', { name: /演示用量/ })
      await expect(usage).toHaveAccessibleName(/5 小时已用 36%.*本周已用 68%/)
      await expect(usage.locator('.usage-alert')).toBeHidden()
      await usage.click()
      const details = page.getByRole('region', { name: '用量摘要' })
      await expect(details).toContainText('周一 00:00 重置')
      await page
        .locator('[data-usage]')
        .evaluate((el) => el.dispatchEvent(new CustomEvent('usagechange', { detail: [100, null] })))
      await expect(usage).toHaveAccessibleName(/已用尽.*暂不可用/)
      await expect(usage.locator('.usage-alert')).toBeVisible()
      await expect(details).toContainText('请稍后重试')
      await page.keyboard.press('Escape')
      await expect(details).toBeHidden()
    })

    test('代码分组菜单取消和提交，切换模式保留附件与草稿', async ({ page }) => {
      await page.goto(chatgpt + 'workspace/' + '?framework=' + framework)
      const input = page.getByRole('textbox', { name: '输入任务' })
      await input.fill('手稿第一段\n第二段')
      await page
        .locator('input[type=file]')
        .setInputFiles({ name: '摘要.txt', mimeType: 'text/plain', buffer: Buffer.from('内容') })
      await switchApp(page, 'Codex')
      const trigger = page.getByRole('button', { name: '代码回复方式' })
      await trigger.press('ArrowDown')
      await expect(page.getByRole('menuitemradio', { name: '定位问题' })).toBeFocused()
      await page.keyboard.press('End')
      await page.keyboard.press('Escape')
      await expect(trigger).toBeFocused()
      await expect(trigger).toHaveText('定位问题')
      await trigger.click()
      await page.getByRole('menuitemradio', { name: '测试清单' }).click()
      await page.getByRole('button', { name: '加入输入框' }).click()
      await input.press('Enter')
      await expect(page.getByLabel('任务消息')).toContainText('请求失败')
      await switchApp(page, 'ChatGPT')
      await expect(input).toHaveValue('手稿第一段\n第二段')
      await expect(page.getByRole('button', { name: /移除附件/ })).toBeVisible()
      await page.keyboard.press('Control+k')
      await page.getByRole('searchbox').fill('保留筛选')
      await expect(page.getByRole('dialog')).toContainText('没有相关任务')
      await page.keyboard.press('Escape')
      await switchApp(page, 'Codex')
      await page.keyboard.press('Control+k')
      await page.getByRole('searchbox').fill('保留筛选')
      await expect(page.getByRole('dialog')).toContainText('保留筛选')
      await page.keyboard.press('ArrowDown')
      await page.keyboard.press('Enter')
      await expect(input).toBeFocused()
      await expect(page.getByLabel('任务消息')).toContainText('保留筛选')
    })

    test('拾页从匹配正文恢复已发送内容，减少动效时不播放入场', async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' })
      await page.goto(claude + '?framework=' + framework)
      const input = page.getByRole('textbox', { name: '输入消息' })
      await input.fill('周五前寄出样张')
      await input.press('Enter')
      await expect(page.getByLabel('会话消息')).toContainText('已知事实')
      await page.getByRole('button', { name: '新建会话' }).click()
      await page.keyboard.press('Control+k')
      await page.getByRole('searchbox').fill('已知事实')
      await page.keyboard.press('ArrowDown')
      await page.keyboard.press('Enter')
      await expect(page.getByLabel('会话消息')).toContainText('周五前寄出样张')
      await expect(input).toBeFocused()
      await expect(page.locator('.message').first()).toHaveCSS('animation-duration', '0s')
    })

    for (const width of [320, 390, 768, 1024, 1440]) {
      test(`工作台、菜单和站点在 ${width}px 下保留操作和阅读宽度`, async ({ page }) => {
        await page.setViewportSize({ width, height: 820 })
        await page.emulateMedia({ colorScheme: 'dark', reducedMotion: 'reduce' })
        for (const path of [
          claude,
          chatgpt + 'workspace/',
          chatgpt + 'settings/',
          chatgpt + 'focus/',
          site + 'home/',
          site + 'guide/',
        ]) {
          await page.goto(path + '?framework=' + framework)
          await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
          if (path === chatgpt + 'workspace/') {
            await switchApp(page, 'Codex')
            await page.getByRole('button', { name: '代码回复方式' }).click()
            await expect(page.getByRole('menu')).toBeInViewport({ ratio: 1 })
            await page.keyboard.press('Escape')
            await page.getByLabel('输入任务').fill('a'.repeat(300))
            await page.getByLabel('输入任务').press('Enter')
            await expect(page.getByLabel('任务消息')).toContainText('a'.repeat(300))
          }
          expect(
            await page.evaluate(() => document.documentElement.scrollWidth),
            path,
          ).toBeLessThanOrEqual(width)
        }
      })
    }

    test('工作清单按任务恢复，新任务从零开始', async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' })
      await page.goto(chatgpt + 'workspace/' + '?framework=' + framework)
      await page.getByRole('button', { name: '工作', exact: true }).click()
      await page.getByRole('checkbox', { name: '核对材料与目标' }).click()
      await page.getByLabel('输入任务').fill('准备周会')
      await page.getByLabel('输入任务').press('Enter')
      await expect(page.getByText('回复已完成')).toBeVisible()
      await page.getByRole('button', { name: '新建任务' }).click()
      await expect(page.getByRole('checkbox', { name: '核对材料与目标' })).not.toBeChecked()
      await page.reload()
      await page.getByRole('button', { name: /准备周会/ }).click()
      await expect(page.getByRole('checkbox', { name: '核对材料与目标' })).toBeChecked()
      await expect(page.locator('#plan-count')).toHaveText('1/3')
      await expect(page.locator('#plan-progress')).toHaveText('已完成 1 / 3 项')
    })

    test('拾页分段单选支持键盘，偏好同步至工作台', async ({ page }) => {
      await page.emulateMedia({ colorScheme: 'light' })
      await page.goto(claude + '../components/' + '?framework=' + framework)
      await page.getByRole('radio', { name: '浅色' }).press('ArrowRight')
      await expect(page.getByRole('radio', { name: '深色' })).toBeChecked()
      await page.getByRole('radio', { name: '减少动效' }).click()
      await page.goto(claude + '?framework=' + framework)
      await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
      await expect(page.locator('html')).toHaveAttribute('data-motion', 'reduce')
    })
  })
}
