import { execFileSync, spawnSync } from 'node:child_process'
import { existsSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { afterEach, beforeEach, expect, test } from 'vitest'

const skill = resolve('plugins/yi-slides/skills/yi-slides')
const init = join(skill, 'scripts/workspace.py')
let project: string

beforeEach(() => { project = mkdtempSync(join(tmpdir(), 'yi-slides-')) })
afterEach(() => rmSync(project, { recursive: true, force: true }))

test('目标访谈和逐章审查能分次进行，恢复时保留用户决定、正文和已生成的内容', () => {
  const title = '年度 述职'
  const root = join(project, '.yi-slides', title)
  const run = (...args: string[]) => execFileSync('python3', [init, project, title, ...args], { cwd: project })
  run()
  for (const doc of ['progress', 'decisions', 'brief', 'materials', 'evidence', 'outline', 'design']) {
    expect(existsSync(join(root, doc + '.md'))).toBe(true)
  }
  expect(existsSync(join(root, 'assets'))).toBe(true)
  expect(existsSync(join(root, 'deck.json'))).toBe(false)
  run('--chapter', '01-职责', '--chapter', '02-贡献')
  const draft = join(root, 'chapters/01-职责.md')
  expect(readFileSync(draft, 'utf8')).toContain('口述讲解')
  const edits = new Map([
    [draft, '第一章定稿'],
    [join(root, 'decisions.md'), '用户确认第一章 v2'],
    [join(root, 'progress.md'), '第二章待补充材料，下一问是优化前的基线'],
    [join(root, 'deck.json'), readFileSync(join(skill, 'examples/insight.json'), 'utf8')],
  ])
  for (const [path, content] of edits) writeFileSync(path, content)
  run('--chapter', '01-职责', '--chapter', '03-计划')
  for (const [path, content] of edits) expect(readFileSync(path, 'utf8')).toBe(content)
  expect(existsSync(join(root, 'chapters/03-计划.md'))).toBe(true)
  execFileSync('python3', [join(skill, 'scripts/build.py'), join(root, 'deck.json'), join(project, '演示.html')])
  expect(readFileSync(join(project, '演示.html'), 'utf8')).not.toContain('第一章定稿')
})

test('项目和章节名不能越出工作目录，也不能通过目录链接写入别处', () => {
  const run = (...args: string[]) => spawnSync('python3', [init, project, ...args], { encoding: 'utf8' })
  expect(run('../其他项目').stderr).toContain('单个项目名')
  expect(run('报告', '--chapter', '../brief').stderr).toContain('单个项目名')
  symlinkSync(project, join(project, '.yi-slides'), 'dir')
  expect(run('报告').stderr).toContain('符号链接')
  expect(existsSync(join(project, '报告'))).toBe(false)
})
