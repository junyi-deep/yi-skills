import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { test, expect } from '@playwright/test'
import { PDFDocument } from 'pdf-lib'

const skill = resolve('plugins/yi-slides/skills/yi-slides')
function emit(example: string, target: string, ...args: string[]) {
  execFileSync('python3', [join(skill, 'scripts/export.py'), join(skill, 'examples', example + '.json'), target, ...args])
  const report = JSON.parse(readFileSync(target + '.report.json', 'utf8'))
  expect(report.success).toBe(true)
  expect(report.offline).toBe(true)
  return report
}

test('离线 PDF 分步分页、讲义与 PNG 尺寸回读', async ({}, info) => {
  test.setTimeout(90000)
  const pdf = info.outputPath('分步.pdf')
  const report = emit('keynote', pdf, '--pages', '3', '--steps')
  expect(report.frames.map((frame: {step: number})=>frame.step)).toEqual([1,2,3])
  expect(report.notes).toBe(false)
  const deck = await PDFDocument.load(readFileSync(pdf))
  expect(deck.getPageCount()).toBe(3)
  expect(deck.getPage(0).getWidth()).toBeCloseTo(1200, 0)
  const handout = info.outputPath('讲义.pdf')
  expect(emit('keynote', handout, '--pages', '1', '--format', 'handout').notes).toBe(true)
  expect((await PDFDocument.load(readFileSync(handout))).getPage(0).getHeight()).toBeGreaterThan(700)
  const png = info.outputPath('选页.png')
  expect(emit('keynote', png, '--pages', '3', '--width', '1280').frames[0].step).toBe(3)
  expect(readFileSync(png).readUInt32BE(16)).toBe(1280)
})

test('可编辑 PPTX 保留数据工作簿、两张表和标题，高清 PPTX 含整页图片与可选讲稿', async ({}, info) => {
  test.setTimeout(120000)
  const editable = emit('insight-a', info.outputPath('可编辑.pptx'), '--format', 'editable')
  expect(editable.packageVerified).toBe(true)
  expect(editable.frames[0]).toMatchObject({tables:2, charts:1})
  expect(editable.frames[0].texts).toBeGreaterThan(10)
  expect(editable.notes).toBe(false)
  const pptx = info.outputPath('高清.pptx')
  expect(emit('keynote', pptx, '--notes', '--pages', '1').packageVerified).toBe(true)
  const archive = execFileSync('python3', ['-c',
    'from zipfile import ZipFile;import sys;z=ZipFile(sys.argv[1]);print(z.read("ppt/notesSlides/notesSlide1.xml").decode());print(z.read("ppt/slides/slide1.xml").decode())',
    pptx], {encoding:'utf8'})
  expect(archive).toContain('交期')
  expect(archive).toContain('<p:pic>')
})
