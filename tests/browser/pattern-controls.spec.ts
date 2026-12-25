import { test, expect, type Page } from '@playwright/test'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

async function checkVisibleControls(page: Page) {
  // Base UI 和 Reka UI 会生成隐藏表单字段。这里检查用户实际看到的选择器。
  const native = page.locator(
    'select,details,summary,dialog,progress,meter,input:is([type=date],[type=month],[type=number],[type=radio],[type=checkbox],[type=range])',
  )
  const visible = await native.evaluateAll((fields) =>
    fields
      .filter((field) => {
        // Base UI 的滑块用被完全裁切的范围输入接收辅助技术和键盘操作。
        if (
          field.matches('input[type=range]') &&
          field.closest('[data-slot=slider]') &&
          getComputedStyle(field).clipPath === 'inset(50%)'
        )
          return false
        const box = field.getBoundingClientRect()
        return field.checkVisibility() && box.width > 1 && box.height > 1
      })
      .map((field) => field.outerHTML.slice(0, 160)),
  )
  expect(visible).toEqual([])
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth - innerWidth),
  ).toBeLessThanOrEqual(1)
}

for (const framework of ['react', 'vue']) {
  test.describe('通用组件 · ' + framework, () => {
    async function open(page: Page, name: string) {
      const file = resolve('plugins/yi-ui/assets/playground', framework, name + '.html')
      await page.goto(pathToFileURL(file).href)
      await expect(page.locator('[data-component="' + name + '"]')).toBeVisible()
      await checkVisibleControls(page)
    }
    test.beforeEach(async ({ page }) => {
      await page.context().setOffline(true)
      await page.setViewportSize({ width: 360, height: 740 })
      await page.emulateMedia({ reducedMotion: 'reduce' })
    })

    test('级联选择保留气泡、键盘取消和联动重置', async ({ page }) => {
      await open(page, 'cascade')
      const group = page.getByRole('combobox', { name: '分组' })
      const item = page.getByRole('combobox', { name: '项目' })
      const result = page.locator('output')
      await expect(group).toHaveAttribute('data-slot', 'select-trigger')
      await group.hover()
      await expect(page.getByRole('tooltip')).toHaveText('选择分组')
      await page.mouse.move(0, 0)
      await page.locator('#theme').focus()
      await page.keyboard.press('Tab')
      await expect(group).toBeFocused()
      await expect(page.getByRole('tooltip')).toHaveText('选择分组')
      await group.press('Enter')
      await expect(page.getByRole('option', { name: '工具' })).toBeVisible()
      await page.keyboard.press('ArrowDown')
      await page.keyboard.press('Escape')
      await expect(page.getByRole('listbox')).toBeHidden()
      await expect(group).toBeFocused()
      await expect(result).toHaveText('模型 / 通用')
      await group.click()
      await page.getByRole('option', { name: '工具' }).click()
      await expect(result).toHaveText('工具 / 搜索')
      await item.click()
      await page.getByRole('option', { name: '文件' }).click()
      await expect(result).toHaveText('工具 / 文件')
    })

    test('日期通过自定义年月菜单和日期网格选择，倒序可纠正', async ({ page }) => {
      await open(page, 'date-range')
      const start = page.getByRole('button', { name: /^开始/ })
      const end = page.getByRole('button', { name: /^结束/ })
      const result = page.locator('output')
      await start.click()
      const month = page.getByRole('combobox', { name: '月份' })
      await expect(month).toHaveAttribute('data-slot', 'select-trigger')
      await month.click()
      await page.getByRole('option', { name: '02', exact: true }).click()
      await checkVisibleControls(page)
      await page.getByText('18', { exact: true }).click()
      await end.click()
      await page.getByText('12', { exact: true }).click()
      await expect(result).toHaveText('结束日期应晚于或等于开始日期')
      await end.click()
      await page.getByText('24', { exact: true }).click()
      await expect(result).toHaveText(/\d{4}-02-18 至 \d{4}-02-24/)
    })

    test('模型选择支持输入法、Esc 恢复和方向键确认', async ({ page }) => {
      await open(page, 'model-picker')
      const field = page.getByRole('combobox', { name: '查找模型' })
      await expect(field).toHaveAttribute('data-slot', 'input')
      await field.fill('不存在')
      await expect(page.getByRole('listbox')).toHaveText('没有匹配的模型')
      await field.press('Escape')
      await expect(field).toHaveValue('通用 · 标准')
      await field.fill('推理')
      await field.dispatchEvent('keydown', { key: 'Enter', isComposing: true })
      await expect(page.getByRole('listbox')).toBeVisible()
      await field.press('ArrowDown')
      await field.press('Enter')
      await expect(field).toHaveValue('推理 · 代码')
      await expect(field).toHaveAttribute('aria-expanded', 'false')
    })

    test('收起和重开保留勾选，滑块、单选和标签页都能用键盘操作', async ({ page }) => {
      await open(page, 'task-tree')
      const branch = page.getByRole('button', { name: '交互审查' })
      await expect(branch).toHaveAttribute('aria-expanded', 'false')
      await branch.press('Enter')
      const check = page.getByRole('checkbox', { name: '验证窄屏菜单' })
      await check.press('Space')
      await expect(check).toBeChecked()
      await branch.click()
      await expect(check).toBeHidden()
      await branch.click()
      await expect(check).toBeChecked()
      await checkVisibleControls(page)
      await open(page, 'range')
      await page.getByRole('slider', { name: '采样温度' }).press('ArrowRight')
      await expect(page.locator('output')).toHaveText('0.8')
      await open(page, 'segmented')
      await page.getByRole('radio', { name: '自动' }).press('ArrowRight')
      await expect(page.getByRole('radio', { name: '快速' })).toBeChecked()
      await open(page, 'tabs')
      await page.getByRole('tab', { name: '概览' }).press('ArrowRight')
      // Base UI 的离场面板在动画结束前仍挂载，按关联标签核对当前面板。
      await expect(page.getByRole('tab', { name: '历史' })).toHaveAttribute('aria-selected', 'true')
      await expect(page.getByRole('tabpanel', { name: '历史' })).toHaveText('昨天已导出三份报告。')
    })
  })
}
