import { execFileSync, spawnSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { afterEach, beforeEach, expect, test } from 'vitest'

const source = resolve('plugins/yi-slides/skills/yi-slides')
let dir: string
beforeEach(() => { dir = mkdtempSync(join(tmpdir(), 'yi-workflow-')) })
afterEach(() => rmSync(dir, { recursive: true, force: true }))
function run(name: string, ...args: string[]) {
  return execFileSync('python3', [join(source, 'scripts', name+'.py'), ...args], { cwd: dir, encoding: 'utf8' })
}
function read(file: string) { return readFileSync(join(dir, file), 'utf8') }
function save(file: string, data: object) { writeFileSync(join(dir, file), JSON.stringify(data)) }
const common = { title: '新方案', style:'keynote', schemaVersion:1 }
const page = { title: '演示', lead: '主题', notes:'演讲者专属内容', evidence:['内部编号'] }

test('新格式默认隔离备注。升级和按 ID 修订保留未受影响的事实，重复输出中止', () => {
  save('稿.json',{...common, slides:[page, {...page,title:'小结'}]})
  run('build','稿.json','观众.html')
  expect(read('观众.html')).not.toMatch(/演讲者专属内容|内部编号/)
  run('build','稿.json','讲者.html','--presenter')
  expect(read('讲者.html')).toContain('演讲者专属内容')
  run('revise','稿.json','--upgrade','-o','一.json')
  const before = JSON.parse(read('一.json'))
  const id = before.slides[0].id
  save('修改.json',{slides:[{id, title:'更新结论', notes:null}]})
  run('revise','一.json','--patch','修改.json','-o','二.json')
  const after = JSON.parse(read('二.json'))
  expect(after.slides[1]).toEqual(before.slides[1])
  expect(after.slides[0]).not.toHaveProperty('notes')
  expect(after.slides[0]).toMatchObject({id, title:'更新结论', evidence:['内部编号']})
  expect(JSON.parse(run('revise','一.json','--diff','二.json'))).toMatchObject({修改:{[id]:['notes','title']}})
  expect(() => run('revise','二.json','--upgrade','-o','一.json')).toThrow()
  expect(JSON.parse(read('一.json'))).toEqual(before)
})

test('主题、章节、版本、分支和备注明确校验，拒绝不可信属性', () => {
  for (const invalid of [
    {schemaVersion:2}, {navigation:{view:'<script>'}}, {theme:{font:'<style>'}},
    {slides:[{...page, id:'invalid id'}]}, {slides:[{...page, chapter:'无效章节'}]},
    {slides:[{...page, id:'a'},{...page,id:'a'}]},
    {slides:[{...page,layout:'recap',rows:[{cards:[{type:'branch',title:'分支',items:[['甲','a'],['乙','b']]}]}]}]},
  ]) {
    save('稿.json',{...common, slides:[page], ...invalid})
    const result = spawnSync('python3',[join(source,'scripts/build.py'),'稿.json','out.html'],{cwd:dir,encoding:'utf8'})
    expect(result.status).toBe(2)
    expect(result.stderr).not.toContain('Traceback')
  }
  expect(JSON.parse(run('build','--recommend','累计趋势和面积占比'))).toEqual({'累计趋势':'area','面积占比':'treemap'})
})

test('模板可检索、预览、脱敏后跨项目复用，品牌主题可单独提取', () => {
  expect(run('templates','--find','评审')).toContain('review')
  run('templates','--create','review','-o','骨架.json')
  const deck = JSON.parse(read('骨架.json'))
  expect(deck.style).toBe('executive')
  expect(deck.slides).toHaveLength(6)
  deck.theme = {accent:'#a02b14'}
  deck.slides[0].notes = '客户绝密'
  deck.slides[0].rows[0].cards[0].body = '客户绝密'
  save('私有.json', deck)
  run('templates','--save','私有.json','-o','模板.json')
  expect(read('模板.json')).not.toContain('客户绝密')
  run('templates','--brand','私有.json','-o','颜色.json')
  expect(JSON.parse(read('颜色.json'))).toEqual(deck.theme)
  run('templates','--preview','模板.json','--style','insight','-o','演示.html')
  expect(read('演示.html')).toContain('--deck-accent:#a02b14')
  const catalog = JSON.parse(readFileSync(join(source,'templates/index.json'),'utf8'))
  expect(catalog.layouts).toHaveLength(33)
  expect(catalog.scenarios).toHaveLength(10)
})

test('空白和损坏的演示文件不会生成半成品', () => {
  save('空.pptx',{})
  expect(()=>run('import_pptx','空.pptx','导入')).toThrow()
  expect(()=>read('导入/deck.json')).toThrow()
})
