// 由 marketplace:build 生成。
import { readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'

export const name = "yi-slides-skills"
export const inject = ['skills']
const invocation = { modelInvocable: true, userInvocable: true }
const candidates = [
  {
    "name": "yi-slides",
    "description": "将主题、文档、报告和技术方案制作或改写成可离线播放的单文件 HTML 演示稿。用于发布会、Keynote 风格演讲、数据汇报、密集卡片分析、带分步动效的网页幻灯片。交付格式固定为 HTML。"
  }
].map(skill => {
  const base = new URL(`../skills/${skill.name}/`, import.meta.url)
  const path = fileURLToPath(new URL('SKILL.md', base))
  return {
    ...skill, path, invocation, provider: name, source: 'bundled', rank: 600,
    locator: path, resourceBase: { kind: 'directory', path: fileURLToPath(base) },
  }
})

export function apply(ctx) {
  ctx.skills.registerProvider(() => ({
    name,
    async list() { return candidates },
    async get(candidate, options) {
      const file = await readFile(candidate.path, { encoding: 'utf8', signal: options?.signal })
      const content = file.replace(/^---\r?\n[\s\S]*?\r?\n---[ \t]*(?:\r?\n|$)/, '').trim()
      return {
        path: candidate.path, name: candidate.name, description: candidate.description,
        invocation, provider: name, source: 'bundled', resourceBase: candidate.resourceBase, content,
      }
    },
  }))
}
