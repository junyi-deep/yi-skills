import { execFileSync, spawnSync } from 'node:child_process'
import { readFileSync, writeFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { test, expect } from '@playwright/test'

const ui = 'plugins/yi-ui/scripts/yi_ui.py'
const slides = 'plugins/yi-slides/skills/yi-slides/scripts/build.py'
const python = (script: string, ...args: string[]) =>
  execFileSync('python3', [script, ...args], { encoding: 'utf8' })

test('组合预览离线运行，搜索可取消，删除需两次独立触发且可恢复', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  await page.context().setOffline(true)
  const folder = test.info().outputDir
  for (const id of ['agent-workspace', 'preferences']) {
    const target = test.info().outputPath(id + '.html')
    python(ui, '--project', folder, 'recipe', 'preview', id, '--profile', 'builtin:chatgpt', '--out', target)
    await page.goto(pathToFileURL(target).href)
    if (id === 'agent-workspace') {
      const input = page.getByRole('combobox')
      await input.fill('不存在')
      await expect(page.getByRole('listbox')).toHaveText('没有匹配的模型')
      await input.press('Escape')
      await expect(input).toHaveValue('通用 · 标准')
      await expect(input).toHaveAttribute('aria-expanded', 'false')
      await input.fill('推理')
      await input.press('ArrowDown')
      await input.press('Enter')
      await expect(input).toHaveValue('推理 · 代码')
      await expect(input).toHaveAttribute('aria-expanded', 'false')
      // 关闭的浮层在离场动画结束前仍可能占据旧视口宽度。
      await expect(page.locator('[role="listbox"]')).toHaveCount(0)
    } else {
      const button = page.locator('button.danger')
      await button.hover()
      await expect(page.getByRole('tooltip')).toHaveText('删除评审草稿')
      await button.click()
      await expect(page.getByRole('tooltip')).toContainText('可恢复')
      await button.press('Escape')
      await expect(button).not.toHaveAttribute('data-armed', '')
      await button.press('Enter')
      await page.waitForTimeout(400)
      await button.press('Enter')
      await page.getByRole('button', { name: '恢复', exact: true }).click()
      await expect(button).toBeFocused()
    }
    await page.setViewportSize({ width: 320, height: 800 })
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)
  }
  expect(errors).toEqual([])
})

test('页面检查会拒绝缺少预期组件、只有 title 的图标与窄屏溢出', () => {
  const target = test.info().outputPath('broken.html')
  writeFileSync(target, '<div style="width:500px"><button title="查看"><svg></svg></button><select><option>系统菜单</option></select></div>')
  const result = spawnSync(
    'python3',
    [ui, '--project', test.info().outputDir, 'check', target, '--expect', 'main'],
    { encoding: 'utf8' },
  )
  expect(result.status, result.stderr).toBe(1)
  expect(JSON.parse(result.stdout).views).toHaveLength(5)
  for (const problem of ['发现原生控件或未识别的组件 select', '页面横向溢出', '未找到预期组件', '无法通过悬停或键盘读取气泡'])
    expect(result.stdout).toContain(problem)
})

test('三种引擎按表达意图离线绘制全部图形，Canvas 场景可分步与打印', async ({ page }) => {
  const kinds = Object.values(JSON.parse(python(slides, '--recommend', '全部'))) as string[]
  expect(new Set(kinds).size).toBe(23)
  const scenes = [
    'agent-orchestration',
    'particle-flow',
    'network-growth',
    'architecture-build',
    'request-routing',
    'data-compression',
    'timeline-reveal',
    'code-execution',
    'comparison-morph',
    'token-stream',
  ]
  const plots = kinds.map((kind) => {
    const data = ['sankey', 'network', 'heatmap'].includes(kind)
      ? [
          ['甲', '乙', 3],
          ['甲', '丙', 4],
        ]
      : ['scatter', 'gantt', 'dumbbell'].includes(kind)
        ? [
            ['甲', 1, 3],
            ['乙', 2, 4],
          ]
        : kind === 'bubble'
          ? [
              ['甲', 1, 3, 2],
              ['乙', 2, 4, 1],
            ]
          : [
                'timeline',
                'process',
                'roadmap',
                'pyramid',
                'cycle',
                'hierarchy',
                'comparison',
                'matrix',
              ].includes(kind)
            ? ['甲', '乙', '丙', '丁'].slice(0, kind === 'matrix' ? 4 : 2).map((label) => [label, '说明'])
            : [
                ['甲', 5],
                ['乙', 3],
              ]
    return {
      layout: 'visual',
      title: kind,
      lead: '读图',
      visual: { kind, data, axes: ['甲', '乙'], root: '根', alt: '说明' },
    }
  })
  const deck = {
    title: '离线检查',
    style: 'insight',
    slides: [
      ...scenes.map((scene) => ({
        layout: 'scene',
        scene,
        title: scene,
        lead: '步骤',
        nodes: ['取样', '分析', '总结'],
        steps: ['开始', '继续'],
      })),
      ...plots,
      {
        title: '网格',
        lead: '卡片模式',
        rows: [{ cards: [{ type: 'visual', visual: plots[0].visual, title: '趋势' }] }],
      },
    ],
  }
  const source = test.info().outputPath('deck.json')
  const output = test.info().outputPath('deck.html')
  writeFileSync(source, JSON.stringify(deck))
  python(slides, source, output)
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('request', (r) => {
    if (/^https?:/.test(r.url())) errors.push(r.url())
  })
  await page.context().setOffline(true)
  await page.setContent(readFileSync(output, 'utf8'))
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect(page.locator('.plot')).toHaveCount(24)
  expect(
    await page
      .locator('.plot')
      .evaluateAll((images) => images.every((el) => el instanceof HTMLImageElement && el.naturalWidth > 0)),
  ).toBe(true)
  for (const name of scenes) {
    await expect(page.locator('.scene-board:visible')).toHaveAttribute('data-scene', name)
    await page.keyboard.press('ArrowRight')
    await expect(page.locator('.cues:visible .current')).toHaveText('继续')
    await page.keyboard.press('ArrowRight')
  }
  await page.keyboard.press('ArrowLeft')
  await page.keyboard.press('r')
  await expect(page.locator('.cues:visible .current')).toHaveText('开始')
  await page.keyboard.press('End')
  await page.locator('.expand:visible').click()
  await expect(page.locator('#detail .plot')).toBeVisible()
  await page.keyboard.press('Escape')
  expect(await page.evaluate('window.yiSlides.audit()')).toEqual([])
  await page.emulateMedia({ media: 'print' })
  await expect(page.locator('main section:visible')).toHaveCount(deck.slides.length)
  expect(errors).toEqual([])
})

test('无效图形、动效参数与越界视频不能生成成品', () => {
  const source = test.info().outputPath('bad.json')
  for (const [layout, body] of Object.entries({
    visual: { visual: { kind: 'gantt', alt: '示例', data: [['阶段', 5, 2]] } },
    scene: { scene: 'token-stream', nodes: ['甲', '乙'], motion: { duration: 5 } },
    video: { video: '../test.mp4', image: 'still.png', alt: '说明' },
  })) {
    writeFileSync(
      source,
      JSON.stringify({
        title: '检查',
        style: 'keynote',
        slides: [{ title: '标题', lead: '正文', layout, ...body }],
      }),
    )
    const result = spawnSync('python3', [slides, source, test.info().outputPath('bad.html')], {
      encoding: 'utf8',
    })
    expect(result.status).not.toBe(0)
    expect(result.stderr).toContain('第 1 页')
  }
})
