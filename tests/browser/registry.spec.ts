import { test, expect } from '@playwright/test'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

const assets = resolve('plugins/yi-ui/assets')
for (const framework of ['react', 'vue']) {
  test('离线挂载完整目录并保留工坊主题 · ' + framework, async ({ page }) => {
    test.setTimeout(120_000)
    const read = (file: string) =>
      JSON.parse(readFileSync(resolve(assets, 'registry', framework, file), 'utf8'))
    const { items } = read('registry.json')
    const errors: string[] = []
    page.on('pageerror', (error) => errors.push(page.url() + ' ' + error.message))
    page.on('requestfailed', (request) => errors.push(request.url()))
    await page.context().setOffline(true)
    await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'reduce' })
    expect(items.length).toBeGreaterThanOrEqual(56)
    for (const { name } of items) {
      const item = read(name + '.json')
      const ext = framework === 'react' ? 'tsx' : 'vue'
      const entry = item.files.find(
        (file: { path: string }) => file.path === 'yi-ui/' + name + '/index.' + ext,
      )
      expect(entry?.content, name).toBeTruthy()
      expect(item.registryDependencies.length, name).toBeGreaterThan(0)
      if (['chatgpt', 'tool-app', 'website'].includes(name)) {
        const sources = item.files.map(({ content }: { content: string }) => content).join('\n')
        expect(entry.content).toContain('yi-page')
        expect(entry.content).toContain('data-yi-style')
        expect(sources).toContain('--background: var(--yi-canvas)')
        expect(sources).toContain(framework === 'react' ? 'motion/react' : 'motion-v')
        expect(sources).not.toMatch(/href="\.\.\/(?:settings|workspace|components|guide|focus)\/"/)
        expect(item.registryDependencies).toContain('button')
      }
      const uri = pathToFileURL(resolve(assets, 'playground', framework, name + '.html'))
      await page.goto(uri.href + '?theme=dark')
      await expect(page.locator('#root > :first-child'), name).toBeAttached()
      await page.evaluate(
        () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))),
      )
      await expect(page.locator('html'), name).toHaveAttribute('data-theme', 'dark')
      const broken = await page
        .locator('#root use[href], #root svg:visible use')
        .evaluateAll((icons) =>
          icons
            .map((icon) => icon.getAttribute('href') || '')
            .filter((ref) => !document.getElementById(ref.slice(1))),
        )
      expect(broken, name).toEqual([])
      expect(errors, name).toEqual([])
    }
  })
}
