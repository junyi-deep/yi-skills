// 由 marketplace:build 生成。
import { readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'

export const name = "yi-slides-skills"
export const inject = ['skills']
const invocation = { modelInvocable: true, userInvocable: true }
const candidates = [
  {
    "name": "yi-slides",
    "description": "制作、续写和审查演示稿，适用于述职复盘、技术分享、方案评审、培训与产品发布。支持导入 PPTX、模板预览、局部改页、离线 HTML 演示、双屏排练，以及 PDF、PNG、高清或可编辑 PowerPoint、讲义、Markdown 和视频导出。"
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
