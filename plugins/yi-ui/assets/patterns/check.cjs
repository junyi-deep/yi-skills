// 探测使用真实页面事件。仅点击调用方显式指定的控件。
const fs = require('node:fs')
const path = require('node:path')
const config = JSON.parse(fs.readFileSync(0, 'utf8'))
const floating =
  '[role=dialog], [role=alertdialog], [role=menu], [role=listbox], dialog:modal, [popover]:popover-open:not([role=tooltip])'
const activeLayer = (page) => page.locator(floating).filter({ visible: true }).last()

async function settle(page) {
  await page.evaluate(
    () =>
      new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))),
  )
}

function browserDriver() {
  for (const name of ['@playwright/test', 'playwright']) {
    try {
      return require(require.resolve(name, { paths: [config.project, __dirname, process.cwd()] }))
        .chromium
    } catch (error) {
      if (error.code !== 'MODULE_NOT_FOUND') throw error
    }
  }
  throw new Error('需要在项目中安装 Playwright 与 Chromium，见 yi-ui 使用说明')
}

async function checkViewport(page, width, theme, issues, trigger) {
  const mode = width + '/' + theme
  const report = (message) => issues.push({ mode, message })
  const errors = await page.evaluate(
    ({ theme, expected, colors }) => {
      const errors = []
      const root = document.documentElement
      const styles = getComputedStyle(root)
      if (root.scrollWidth > innerWidth + 1) errors.push('页面横向溢出')
      // 控件库会为表单提交生成不可见的 select/input，不能把它们等同于用户可操作的控件。
      const selectors =
        'select,button,input,textarea,details,summary,dialog,progress,meter,[role="button"],[role="combobox"],[role="checkbox"],[role="switch"],[role="radio"],[role="slider"]'
      for (const field of document.querySelectorAll(selectors)) {
        const box = field.getBoundingClientRect()
        if (
          !field.checkVisibility() ||
          box.width <= 1 ||
          box.height <= 1 ||
          field.matches('input[type=hidden]')
        )
          continue
        if (
          field.matches('input[type=range]') &&
          field.closest('[data-slot=slider]') &&
          getComputedStyle(field).clipPath === 'inset(50%)'
        )
          continue
        const picker = field.matches(
          'select,details,summary,dialog,progress,meter,input:is([type=date],[type=week],[type=time],[type=month],[type=datetime-local],[type=color],[type=checkbox],[type=radio],[type=range])',
        )
        if (picker || !field.matches('[data-slot], [data-yi-control]')) {
          const label = field.getAttribute('aria-label') || field.id || field.tagName.toLowerCase()
          errors.push('发现原生控件或未识别的组件 ' + label + '，核对源码并使用对应的 UI 组件')
        }
      }
      for (const selector of expected) {
        if (!document.querySelector(selector)) errors.push('未找到预期组件 ' + selector)
      }
      for (const [key, value] of Object.entries(colors)) {
        const token = '--yi-' + key
        const actual = styles.getPropertyValue(token).trim()
        if (actual && actual.toLowerCase() !== value.toLowerCase())
          errors.push(theme + ' 主题变量偏差 ' + token)
      }
      for (const control of document.querySelectorAll(
        '[aria-expanded=true][aria-controls], [popover]:popover-open, dialog[open]',
      )) {
        const layer = control.hasAttribute('aria-controls')
          ? document.getElementById(control.getAttribute('aria-controls'))
          : control
        if (!layer) {
          errors.push('展开控件缺少目标')
          continue
        }
        const box = layer.getBoundingClientRect()
        if (
          box.left < -1 ||
          box.right > innerWidth + 1 ||
          box.top < -1 ||
          box.bottom > innerHeight + 1
        )
          errors.push('浮层溢出 ' + layer.id)
      }
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
        for (const animation of document.getAnimations()) {
          if (animation.playState === 'running' && animation.effect?.getTiming().duration > 200)
            errors.push('减少动效下仍有长动画')
        }
      }
      return errors
    },
    { theme, expected: config.expected, colors: config.tokens[theme] },
  )
  errors.forEach(report)
  // 首轮已检查背景。菜单打开后，模态遮罩或焦点锁会阻止背景操作，此时只探测浮层。
  const layer = activeLayer(page)
  const scope = (await layer.count()) ? layer : page
  const controls = scope.locator(
    'button:has(svg), a[href]:has(svg), [role=option]:has(svg), [role=tab]:has(svg), [role=button]:has(svg), [role^=menuitem]:has(svg), summary, [data-tip], button[aria-label]:has-text("×"), button[aria-label]:empty',
  )
  let tested = 0
  for (const control of await controls.all()) {
    if (await control.evaluate((el) => el.closest('[inert], [aria-hidden=true]') !== null)) continue
    // 列表行的次要操作会随鼠标移出而隐藏。先悬停所属行，再从同行主操作按 Tab 验证可达性。
    const row = control.locator('xpath=..')
    const conditional = await control.evaluate(
      (el) =>
        (el.getBoundingClientRect().width > 0 && getComputedStyle(el).visibility === 'hidden') ||
        Array.from(el.classList).some(
          (name) =>
            name.startsWith('group-focus-within/') || name.startsWith('group-hover:opacity-'),
        ),
    )
    if (conditional && (await row.isVisible())) await row.hover({ timeout: 1400 }).catch(() => {})
    if (!(await control.isVisible())) continue
    const label = await control.evaluate(
      (el) => el.getAttribute('aria-label') || el.innerText || el.labels?.[0]?.innerText,
    )
    if (!label && !(await control.getAttribute('aria-labelledby'))) report('操作图标缺少名称')
    const tip = page.locator('[role=tooltip]:visible')
    try {
      await control.hover({ timeout: 1400 })
      await tip.first().waitFor({ timeout: 900 })
      const box = await tip.first().boundingBox()
      if (
        !box ||
        box.x < -1 ||
        box.x + box.width > width + 1 ||
        box.y < -1 ||
        box.y + box.height > page.viewportSize().height + 1 ||
        !(await tip.first().innerText()).trim()
      )
        report('气泡不可读 ' + label)
      await page.mouse.move(0, 0)
      if ((await control.isEnabled()) && (await control.getAttribute('aria-disabled')) !== 'true') {
        await control.evaluate((el) => el.blur())
        await tip.first().waitFor({ state: 'hidden', timeout: 900 })
        await page.keyboard.press('Shift')
        if (conditional) {
          const primary = row.locator('button, a[href], [tabindex="0"]').first()
          // 等待 :focus-within 使次要按钮进入可聚焦状态，再执行真实 Tab。
          if (await primary.count()) {
            await primary.focus()
            await control.waitFor({ state: 'visible', timeout: 900 })
            await page.keyboard.press('Tab')
          }
        }
        const focused = await control.evaluate((el, conditional) => {
          const target = el instanceof HTMLLabelElement ? el.control : el
          if (!conditional) target.focus()
          return target.matches(':focus-visible')
        }, conditional)
        if (!focused) report('键盘焦点不可见 ' + label)
        await tip.first().waitFor({ timeout: 900 })
        await page.evaluate(() => document.activeElement.blur())
      }
      tested++
    } catch {
      report('无法通过悬停或键盘读取气泡 ' + label)
    }
  }
  if (trigger && scope !== page && (await trigger.getAttribute('aria-expanded')) === 'true') {
    // 探测时可能把焦点移出了菜单，先还原键盘导航位置再按 Escape。
    const target = scope.locator('[tabindex="0"], [role^=menuitem], button, input').first()
    if (await target.count()) await target.focus()
    await page.keyboard.press('Escape')
    try {
      await layer.waitFor({ state: 'hidden', timeout: 1000 })
      if ((await trigger.getAttribute('aria-expanded')) === 'true') report('Esc 未收起 ' + trigger)
    } catch {
      report('Esc 未收起 ' + trigger)
    }
  }
  return tested
}

async function main() {
  const chromium = browserDriver()
  const browser = await chromium.launch()
  const issues = []
  const views = []
  try {
    if (config.shots) fs.mkdirSync(config.shots, { recursive: true })
    for (const [width, theme] of [
      [1440, 'light'],
      [1440, 'dark'],
      [768, 'light'],
      [390, 'dark'],
      [320, 'light'],
    ]) {
      const page = await browser.newPage({
        viewport: { width, height: 900 },
        colorScheme: theme,
        reducedMotion: width === 320 ? 'reduce' : 'no-preference',
      })
      page.setDefaultTimeout(3500)
      page.on('pageerror', (error) => issues.push({ width, message: error.message }))
      await page.goto(config.url, { timeout: 20000 })
      await page.evaluate(async (theme) => {
        await document.fonts.ready
        if (getComputedStyle(document.documentElement).getPropertyValue('--yi-ink')) {
          document.documentElement.dataset.theme = theme
        }
      }, theme)
      await settle(page)
      const snapshot = async (suffix) => {
        if (config.shots)
          await page.screenshot({
            path: path.join(config.shots, width + '-' + theme + suffix + '.png'),
            fullPage: true,
            animations: 'disabled',
          })
      }
      await snapshot('')
      let icons = await checkViewport(page, width, theme, issues)
      for (const [index, selector] of config.selectors.entries()) {
        try {
          const control = page.locator(selector).first()
          const before = await control.boundingBox()
          await control.click()
          await settle(page)
          const after = await control.boundingBox()
          if (
            (await control.getAttribute('aria-busy')) === 'true' &&
            before &&
            after &&
            Math.abs(before.width - after.width) > 1
          )
            issues.push({ width, message: '加载时按钮变宽 ' + selector })
          await snapshot('-' + (index + 1))
          icons += await checkViewport(page, width, theme, issues, control)
        } catch {
          issues.push({ width, message: '交互探测失败 ' + selector })
        }
      }
      views.push({ width, theme, icons })
      await page.close()
    }
    console.log(JSON.stringify({ views, issues, shots: config.shots }))
  } finally {
    await browser.close()
  }
}
main().catch((error) => {
  console.error(error.message)
  process.exitCode = 1
})
