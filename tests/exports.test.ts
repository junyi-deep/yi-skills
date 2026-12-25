import { spawnSync } from 'node:child_process'
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { afterEach, beforeEach, expect, test } from 'vitest'

const script = resolve('plugins/yi-slides/skills/yi-slides/scripts/export.py')
let project: string
let source: string

beforeEach(() => {
  project = mkdtempSync(join(tmpdir(), 'yi-export-'))
  source = join(project, 'deck.json')
  writeFileSync(source, JSON.stringify({
    title: '实验', style: 'insight', export: {pages: '2,1'},
    slides: [
      {title: '首张', lead: '正文', source: '内部来源', notes: '请勿分发', evidence: ['不公开'],
        rows: [{cards: [{type:'gallery', title:'图集',items:[['机密.jpg','公开说明'],['图.png','内容']]}]}]},
      {title: '次张', lead: '数据', rows: [{cards: [{type:'table',title:'表格',columns:['标题','单位'],rows:[['合计',12]]}]}]},
    ],
  }))
})
afterEach(() => rmSync(project, {recursive: true, force: true}))

function run(...args: string[]) {
  return spawnSync('python3', [script, ...args], {encoding:'utf8', cwd:project})
}

test('无浏览器时可按页码选择并转录 Markdown，隔离讲稿、内部证据和媒体路径', () => {
  const out = join(project, '公开.md')
  expect(run(source, out).status).toBe(0)
  const content = readFileSync(out, 'utf8')
  expect(content.indexOf('次张')).toBeLessThan(content.indexOf('首张'))
  expect(content).toContain('合计 · 12')
  expect(content).toContain('公开说明')
  expect(content).toContain('内部来源')
  expect(content).not.toMatch(/请勿分发|不公开|机密/)
  expect(run(source, out).stderr).toContain('已存在')
  const first = join(project, '讲稿.md')
  expect(run(source, first, '--pages', '1', '--notes', '--no-sources').status).toBe(0)
  expect(readFileSync(first, 'utf8')).toContain('请勿分发')
  expect(readFileSync(first, 'utf8')).not.toContain('内部来源')
  expect(readFileSync(first, 'utf8')).not.toContain('次张')
})

test('拒绝错误页码、参数冲突和格式不匹配，失败时不交付半成品', () => {
  for (const [i, range] of ['0', '2-1', '1-2,1', '2-4', '2,'].entries()) {
    const output = join(project, i + '.md')
    expect(run(source, output, '--pages', range).status).not.toBe(0)
    expect(existsSync(output)).toBe(false)
    const report = JSON.parse(readFileSync(output + '.report.json', 'utf8'))
    expect(report.success).toBe(false)
    expect(report.error).toContain('页码')
  }
  expect(run(source, '演示.pptx', '--format', 'pdf').status).not.toBe(0)
  expect(run(source, '讲义.pdf', '--format', 'handout', '--no-notes').status).not.toBe(0)
})
