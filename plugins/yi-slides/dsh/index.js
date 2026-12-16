// 由 marketplace:build 生成。
import { readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'

export const name = "yi-slides-skills"
export const inject = ['skills']
const invocation = { modelInvocable: true, userInvocable: true }
const candidates = [
  {
    "name": "yi-slides",
    "description": "用于策划、续写、审查或制作单文件离线 HTML 演示稿，包括述职、年度汇报、复盘、技术讲解、方案评审、产品发布、Keynote 演讲与 Insight 多卡片分析。支持目标访谈、逐章审稿、数据图表、信息图、Canvas 分步动画和本地视频。"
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
