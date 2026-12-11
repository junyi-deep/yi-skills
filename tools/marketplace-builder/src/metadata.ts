import { lstatSync, readFileSync, readdirSync, realpathSync } from 'node:fs'
import { isAbsolute, join, relative, resolve, sep } from 'node:path'
import { parse as parseVersion, validRange } from 'semver'
import { parse } from 'yaml'
import { z } from 'zod'

export const targets = ['claude', 'codex', 'dsh'] as const
const target = z.enum(targets)
export const id = z.string().max(64).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
const line = z.string().trim().min(1)
const localized = z.strictObject({ en: line, zh: line })
const version = line.refine(value => {
  const parsed = parseVersion(value)
  return parsed && `${parsed.version}${parsed.build.length ? '+' + parsed.build.join('.') : ''}` === value
}, '版本必须符合标准 SemVer 格式')
const range = line.refine(value => validRange(value) !== null, '请使用有效的 SemVer 版本范围')
const https = z.url({ protocol: /^https$/ }).refine(value => {
  const url = new URL(value)
  return !url.username && !url.password
}, '必须使用不含凭据的 HTTPS 地址')
const componentPath = z.string().regex(/^(?!.*(?:^|\/)\.{1,2}(?:\/|$))[\w.-]+(?:\/[\w.-]+)*$/)

export const marketSchema = z.strictObject({
  schemaVersion: z.literal(1),
  id,
  owner: line,
  title: localized,
  description: localized,
  repository: https.optional(),
})

export const pluginSchema = z.strictObject({
  schemaVersion: z.literal(1),
  id,
  name: line,
  title: localized.optional(),
  version,
  description: line,
  descriptionZh: line.optional(),
  author: z.strictObject({ name: line, url: https.optional(), email: z.email().optional() }),
  license: line,
  homepage: https.optional(),
  repository: https.optional(),
  keywords: z.array(line).min(1),
  category: line,
  compatibility: z.strictObject({ claudeCode: range.optional(), codex: range.optional(), dsh: range.optional() }),
  distribution: z.strictObject({ claude: z.boolean(), codex: z.boolean(), dsh: z.boolean() }),
  components: z.strictObject({
    skills: z.array(z.strictObject({
      path: componentPath,
      targets: z.array(target).min(1),
    })),
    commands: z.strictObject({ claude: z.array(componentPath) }).optional(),
    agents: z.strictObject({ claude: z.array(componentPath) }).optional(),
    hooks: z.strictObject({ claude: componentPath.optional(), codex: componentPath.optional() }).optional(),
    mcp: z.strictObject({
      implementation: componentPath.optional(),
      claude: componentPath.optional(),
      codex: z.literal('mcp.json').optional(),
    }).optional(),
  }),
  dsh: z.strictObject({
    package: z.string().regex(/^(?:@[a-z0-9][a-z0-9-]*\/)?[a-z0-9][a-z0-9-]*$/).optional(),
    icon: componentPath.optional(),
  }).optional(),
})

export type Market = z.infer<typeof marketSchema>
export type Plugin = z.infer<typeof pluginSchema>
export type Target = z.infer<typeof target>
export type Skill = { name: string; description: string; path: string; targets: Target[] }
export type LoadedPlugin = { root: string; metadata: Plugin; skills: Skill[] }

function inside(root: string, path: string): boolean {
  const rel = relative(root, path)
  return !isAbsolute(rel) && rel !== '..' && !rel.startsWith(`..${sep}`)
}

export function resolveInside(root: string, path: string): string {
  const destination = resolve(root, path)
  if (isAbsolute(path) || !inside(root, destination)) throw new Error(`路径 ${path} 超出目录 ${root}`)
  const actual = realpathSync(destination)
  if (!inside(realpathSync(root), actual)) throw new Error(`符号链接 ${path} 指向目录 ${root} 之外`)
  return actual
}

export function readYaml(path: string): unknown {
  try {
    return parse(readFileSync(path, 'utf8'), { maxAliasCount: 0 })
  } catch (error) {
    throw new Error(`${path}: ${String(error)}`)
  }
}

export function parseFile<T>(schema: z.ZodType<T>, path: string): T {
  const result = schema.safeParse(readYaml(path))
  if (!result.success) throw new Error(`${path}: ${z.prettifyError(result.error)}`)
  return result.data
}

export function frontmatter(path: string): unknown {
  const result = /^---\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)([\s\S]*)$/.exec(readFileSync(path, 'utf8'))
  if (!result?.[2].trim()) throw new Error(`${path}: 需要 YAML 文件头和非空正文`)
  return parse(result[1], { maxAliasCount: 0 })
}

const skillSchema = z.object({ name: id, description: line.max(1024) })

export function loadPlugin(root: string): LoadedPlugin {
  const metadata = parseFile(pluginSchema, resolveInside(root, 'agent-plugin.yaml'))
  const skills = metadata.components.skills.map(skill => {
    const name = skill.path.split('/').at(-1)
    if (skill.path !== `skills/${name}`) throw new Error(`${metadata.id}: 技能必须直接位于 skills/ 下`)
    const path = resolveInside(root, `${skill.path}/SKILL.md`)
    const info = skillSchema.parse(frontmatter(path))
    if (info.name !== name) throw new Error(`${path}: name 必须与目录名一致`)
    if (new Set(skill.targets).size !== skill.targets.length) throw new Error(`${path}: 技能目标平台重复`)
    for (const platform of ['claude', 'codex'] as const) {
      if (metadata.distribution[platform] && !skill.targets.includes(platform)) {
        throw new Error(`${path}: ${platform} 会扫描共享技能目录。请将其加入目标平台，或将该技能移入独立插件`)
      }
    }
    return { ...skill, ...info }
  })
  const declared = new Set(skills.map(skill => skill.name))
  if (declared.size !== skills.length) throw new Error(`${metadata.id}: 技能重复`)
  if (skills.length || lstatExists(join(root, 'skills'))) {
    const directories = readdirSync(resolveInside(root, 'skills'), { withFileTypes: true })
    for (const dir of directories) {
      if (dir.isSymbolicLink() || dir.isDirectory() && !declared.has(dir.name)) {
        throw new Error(`${metadata.id}: 技能未声明或为符号链接: ${dir.name}`)
      }
    }
  }
  if (!skills.length && !metadata.components.agents?.claude.length && !metadata.components.commands?.claude.length &&
      !metadata.components.hooks?.claude && !metadata.components.hooks?.codex &&
      !metadata.components.mcp?.claude && !metadata.components.mcp?.codex) {
    throw new Error(`${metadata.id}: 请至少声明一个组件`)
  }
  if (metadata.distribution.dsh && !skills.some(skill => skill.targets.includes('dsh'))) {
    throw new Error(`${metadata.id}: DSH 插件包至少需要一个技能`)
  }
  for (const [platform, key] of [['claude', 'claudeCode'], ['codex', 'codex'], ['dsh', 'dsh']] as const) {
    if (metadata.distribution[platform] && !metadata.compatibility[key]) {
      throw new Error(`${metadata.id}: 缺少 ${key} 的兼容版本范围`)
    }
  }
  if (!targets.some(platform => metadata.distribution[platform])) throw new Error(`${metadata.id}: 请至少启用一个平台`)
  return { root, metadata, skills }
}

function lstatExists(path: string) {
  return lstatSync(path, { throwIfNoEntry: false }) !== undefined
}

export function listPlugins(root: string): LoadedPlugin[] {
  const directory = resolveInside(root, 'plugins')
  const entries = readdirSync(directory, { withFileTypes: true }).sort((a, b) => a.name < b.name ? -1 : Number(a.name > b.name))
  const seen = new Set<string>()
  return entries.filter(entry => entry.isDirectory() || entry.isSymbolicLink()).map(entry => {
    const path = join(directory, entry.name)
    if (entry.isSymbolicLink()) throw new Error(`插件目录无效: ${path}`)
    const plugin = loadPlugin(path)
    const name = plugin.metadata.id
    if (seen.has(name)) throw new Error(`插件 ID 重复: ${name}`)
    if (name !== entry.name) throw new Error(`${path}: 插件 ID 必须与目录名一致`)
    seen.add(name)
    return plugin
  })
}
