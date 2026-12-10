import { readFileSync } from 'node:fs'
import { z } from 'zod'
import { frontmatter, resolveInside, type LoadedPlugin, type Market } from '../metadata.js'

export const hookConfig = z.object({ hooks: z.record(z.string(), z.array(z.object({
  matcher: z.string().optional(),
  hooks: z.array(z.object({ type: z.string().min(1) })).min(1),
}))) })

export function configFile(root: string, path: string): unknown {
  return JSON.parse(readFileSync(resolveInside(root, path), 'utf8'))
}

export function claudeManifest({ root, metadata }: LoadedPlugin) {
  const { components } = metadata
  for (const path of components.commands?.claude ?? []) {
    if (!path.endsWith('.md')) throw new Error(`Invalid Claude command path: ${path}`)
    z.object({ description: z.string().min(1) }).parse(frontmatter(resolveInside(root, path)))
  }
  for (const path of components.agents?.claude ?? []) {
    if (!path.endsWith('.md')) throw new Error(`Invalid Claude agent path: ${path}`)
    z.object({ name: z.string().min(1), description: z.string().min(1) }).parse(frontmatter(resolveInside(root, path)))
  }
  if (components.hooks?.claude) hookConfig.parse(configFile(root, components.hooks.claude))
  if (components.mcp?.claude) {
    const config = configFile(root, components.mcp.claude)
    const server = z.union([z.object({ command: z.string().min(1) }), z.object({ url: z.url() })])
    const servers = z.record(z.string(), server)
    z.union([z.object({ mcpServers: servers }), servers]).parse(config)
  }
  return {
    name: metadata.id,
    description: metadata.description,
    version: metadata.version,
    author: metadata.author,
    homepage: metadata.homepage,
    repository: metadata.repository,
    license: metadata.license,
    keywords: metadata.keywords,
    commands: pathEntries('commands/', components.commands?.claude),
    agents: pathEntries('agents/', components.agents?.claude),
    hooks: components.hooks?.claude && components.hooks.claude !== 'hooks/hooks.json' ? `./${components.hooks.claude}` : undefined,
    mcpServers: components.mcp?.claude && components.mcp.claude !== '.mcp.json' ? `./${components.mcp.claude}` : undefined,
  }
}

function pathEntries(defaultPrefix: string, paths: string[] = []) {
  const extra = paths.filter(path => !path.startsWith(defaultPrefix) || path.slice(defaultPrefix.length).includes('/'))
  return extra.length ? extra.map(path => `./${path}`) : undefined
}

export function claudeMarket(market: Market, plugins: LoadedPlugin[]) {
  return {
    name: market.id,
    owner: { name: market.owner },
    metadata: { description: market.description.en },
    plugins: plugins.map(({ metadata }) => ({
      name: metadata.id,
      source: `./plugins/${metadata.id}`,
      description: metadata.description,
      version: metadata.version,
      category: metadata.category,
    })),
  }
}
