// 由 marketplace:build 生成。
import { readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'

export const name = "yi-ui-skills"
export const inject = ['skills']
const invocation = { modelInvocable: true, userInvocable: true }
const candidates = [
  {
    "name": "yi-ui-orchestrator",
    "description": "处理明确要求使用 yi-ui、Junyi 个人 UI 风格或 Claude Desktop、ChatGPT 灵感风格的前端任务。根据用户意图选择 yi-ui 的设计、开发、演进或检查流程。"
  },
  {
    "name": "yi-ui-style-studio",
    "description": "创建、列出、查看、激活、克隆、比较、更新、归档或导出 yi-ui 风格档案。用于管理可复用风格及其版本。"
  },
  {
    "name": "yi-ui-project-init",
    "description": "为新项目建立 yi-ui 产品上下文及设计系统，或在兼容现有组件和 Token 的前提下接入已有项目。"
  },
  {
    "name": "yi-ui-frontend-builder",
    "description": "使用 yi-ui 或现有 yi-ui 项目的设计规范开发功能、创建前端页面或定向改进已有 UI，并验证交互与响应式行为。"
  },
  {
    "name": "yi-ui-interaction-designer",
    "description": "为 yi-ui 项目设计或修复渐进式披露、输入、导航、状态反馈、键盘行为与动效。用于有明确操作状态或可访问性约束的界面。"
  },
  {
    "name": "yi-ui-style-curator",
    "description": "记录用户对 yi-ui 的视觉、布局、排版、组件、交互、动效、密度或可访问性偏好，并发布经确认的 风格档案 版本。"
  },
  {
    "name": "yi-ui-design-auditor",
    "description": "审查 yi-ui 界面的设计一致性、信息层级、可访问性、键盘、响应式、动效、组件状态、深色模式与 Token 使用。"
  },
  {
    "name": "yi-ui-impeccable-bridge",
    "description": "检查 yi-ui 环境、项目配置和 Impeccable 安装版本以及可用的 Modern Web Guidance 文件，使用已可调用的 Impeccable 命令或通过 yi-ui 内置流程继续设计工作。"
  },
  {
    "name": "yi-ui-template-library",
    "description": "查找和复用 yi-ui 风格下的工具、官网、对话模板，或将已验证的页面和组件沉淀为项目或个人模板。"
  },
  {
    "name": "grill-me-design",
    "description": "以交互访谈澄清界面设计的真实诉求。可单独调用，也可在 yi-ui 初始化、界面重构或沉淀页面、组件与设计规则时使用。"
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
