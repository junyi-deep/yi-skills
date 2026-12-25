import { execFileSync } from 'node:child_process'
import { realpathSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { test, expect } from '@playwright/test'

test('导出、派生、项目副本和单页沉淀可在离线目录预览两种框架', async ({ page }, info) => {
  const output = info.outputPath('独立副本')
  const folder = join(realpathSync(resolve(output, '..')), '独立副本')
  const run = (...args: string[]) =>
    execFileSync('python3', ['plugins/yi-ui/scripts/yi_ui.py', '--project', folder, ...args], {
      encoding: 'utf8',
      env: { ...process.env, YI_UI_HOME: info.outputPath('personal') },
    })
  const vendor = JSON.parse(run('style', 'vendor', 'builtin:cc-switch'))[0]
  run('style', 'clone', 'builtin:chatgpt', 'compact', '--into', join(folder, 'draft'))
  run('style', 'export', 'builtin:claude-desktop', '--into', join(folder, 'export'))
  const { path } = JSON.parse(
    run(
      'template', 'capture', 'page', 'chat',
      'plugins/yi-ui/assets/style-profiles/chatgpt/templates/conversation/pages/workspace',
      '--profile', 'builtin:chatgpt', '--template', 'conversation',
    ),
  )
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  page.on('requestfailed', (request) => errors.push(request.url().split('/').at(-1)!))
  await page.context().setOffline(true)
  const root = pathToFileURL(resolve(folder) + '/').href
  page.on('request', (request) => {
    if (!request.url().startsWith(root)) errors.push(request.url())
  })
  for (const framework of ['react', 'vue']) {
    for (const entry of [
      join(vendor, 'templates/switchboard/pages/workspace/index.html'),
      join(folder, 'draft/preview/templates/conversation/pages/workspace/index.html'),
      join(folder, 'export/templates/tool-app/pages/workspace/index.html'),
      join(folder, 'export/templates/website/pages/home/index.html'),
      join(path, 'index.html'),
    ]) {
      await page.goto(pathToFileURL(entry).href + '?framework=' + framework)
      await expect(page.locator('#root :is(button, a[href]):visible').first(), entry).toBeVisible()
      const icons = page.locator('#root use')
      if (await icons.count()) {
        expect(await icons.evaluateAll((nodes) => nodes.some((node) => (node as SVGUseElement).getBBox().width > 0))).toBe(true)
      }
      await expect
        .poll(() => page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--yi-ink')))
        .toMatch(/\S/)
      await expect(page.locator('head script[src]')).toHaveAttribute('src', new RegExp('/runtime/' + framework + '\\.js$'))
    }
    await page.locator('a[href="../settings/"]').first().click()
    await expect(page).toHaveURL(new RegExp('settings/index.html\\?framework=' + framework))
    await expect(page.locator('#root button:visible').first()).toBeVisible()
  }
  expect(errors).toEqual([])
})
