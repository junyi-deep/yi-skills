import { stringify } from 'yaml'
import type { LoadedPlugin, Market } from '../metadata.js'

export type TaggedVersion = { version: string; commit: string; timestamp: number; dsh: string }
export type ReleaseSource = { repository: string; versions: ReadonlyMap<string, TaggedVersion[]> }
export const packageName = ({ metadata }: LoadedPlugin) => metadata.dsh?.package ?? `dsh-${metadata.id}`

export function normalizeGitRepository(value: string) {
  const url = new URL(value)
  const path = url.pathname.replace(/\/$/, '').replace(/\.git$/, '')
  if (url.protocol !== 'https:' || url.username || url.password || url.href.includes('?') || url.href.includes('#') ||
      !/^(?:\/[^/]+){2,}$/.test(path) || /\.(?:tgz|tar\.gz)$/i.test(path)) {
    throw new Error('发布仓库必须使用 HTTPS Git 地址，路径需包含 /owner/repo')
  }
  return url.origin + path
}

export function dshManifest(plugin: LoadedPlugin) {
  const { metadata } = plugin
  return {
    name: packageName(plugin),
    version: metadata.version,
    description: metadata.description,
    author: metadata.author.name,
    license: metadata.license,
    type: 'module',
    main: './dsh/index.js',
    files: ['dsh/', 'skills/', 'references/', 'assets/', 'scripts/*.py', 'scripts/requirements.txt', 'schemas/'],
    engines: { dsh: metadata.compatibility.dsh },
    dsh: { bundle: { patch: './dsh/cordis.patch.yml' } },
  }
}

export function dshPatch(plugin: LoadedPlugin) {
  return stringify([{ insert: [{ id: `yi-skills-${plugin.metadata.id}`, name: packageName(plugin) }] }])
}

export function dshEntry(plugin: LoadedPlugin) {
  const entries = plugin.skills.filter(skill => skill.targets.includes('dsh')).map(({ name, description }) => ({ name, description }))
  return `// 由 marketplace:build 生成。
import { readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'

export const name = ${JSON.stringify(plugin.metadata.id + '-skills')}
export const inject = ['skills']
const invocation = { modelInvocable: true, userInvocable: true }
const candidates = ${JSON.stringify(entries, null, 2)}.map(skill => {
  const base = new URL(\`../skills/\${skill.name}/\`, import.meta.url)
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
      const content = file.replace(/^---\\r?\\n[\\s\\S]*?\\r?\\n---[ \\t]*(?:\\r?\\n|$)/, '').trim()
      return {
        path: candidate.path, name: candidate.name, description: candidate.description,
        invocation, provider: name, source: 'bundled', resourceBase: candidate.resourceBase, content,
      }
    },
  }))
}
`
}

export function dshMarket(market: Market, plugins: LoadedPlugin[], release?: ReleaseSource) {
  const repo = release && normalizeGitRepository(release.repository)
  return {
    format: 1,
    title: market.title,
    description: market.description,
    plugins: release ? plugins.flatMap(plugin => {
      const { metadata } = plugin
      const tagged = release.versions.get(metadata.id)
      if (!tagged?.length) return []
      const directory = `plugins/${metadata.id}`
      return [{
        name: packageName(plugin),
        title: metadata.title ?? { en: metadata.name, zh: metadata.name },
        description: { en: metadata.description, zh: metadata.descriptionZh ?? metadata.description },
        author: metadata.author.name,
        icon: metadata.dsh?.icon ? `icons/${metadata.id}${metadata.dsh.icon.slice(metadata.dsh.icon.lastIndexOf('.'))}` : undefined,
        homepage: metadata.homepage ?? repo,
        repository: { url: repo, directory },
        versions: tagged.map(({ version, timestamp, commit, dsh }) => ({
          version,
          publishTimestamp: timestamp,
          source: {
            type: 'git',
            url: `${repo}.git`,
            commit,
            path: directory,
          },
          engines: { dsh },
        })),
      }]
    }) : [],
  }
}
