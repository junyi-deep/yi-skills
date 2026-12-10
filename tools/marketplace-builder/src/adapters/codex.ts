import { z } from 'zod'
import { readFileSync } from 'node:fs'
import { Ajv2020 } from 'ajv/dist/2020.js'
import { configFile, hookConfig } from './claude.js'
import { resolveInside, type LoadedPlugin, type Market } from '../metadata.js'

export const portableSchemaId = 'https://agent-plugins.org/schemas/1.0.0/plugin.schema.json'
const ajv = new Ajv2020()
const mcpSchema = JSON.parse(readFileSync(new URL('../../../../schemas/portable-mcp.schema.json', import.meta.url), 'utf8'))
const portableMcp = ajv.compile<{ mcpServers: Record<string, { cwd?: string; url?: string }> }>(mcpSchema)

export function codexManifest({ root, metadata }: LoadedPlugin) {
  const hookPath = metadata.components.hooks?.codex
  if (hookPath) hookConfig.parse(configFile(root, hookPath))
  if (metadata.components.mcp?.codex) {
    const config = configFile(root, 'mcp.json')
    if (!portableMcp(config)) throw new Error(`mcp.json: ${ajv.errorsText(portableMcp.errors)}`)
    for (const { url, cwd } of Object.values(config.mcpServers)) {
      if (url) z.url({ protocol: /^https$/ }).parse(url)
      if (cwd?.split('/').includes('..')) throw new Error(`Invalid MCP cwd: ${cwd}`)
      if (cwd?.startsWith('./')) resolveInside(root, cwd)
      if (cwd?.startsWith('${PLUGIN_ROOT}/')) resolveInside(root, cwd.slice('${PLUGIN_ROOT}/'.length) || '.')
    }
  }
  return {
    $schema: portableSchemaId,
    name: metadata.id,
    version: metadata.version,
    description: metadata.description,
    author: metadata.author,
    homepage: metadata.homepage,
    repository: metadata.repository,
    license: metadata.license,
    keywords: metadata.keywords,
    extensions: hookPath ? { 'com.openai': { hooks: `./${hookPath}` } } : undefined,
  }
}

export function codexMarket(market: Market, plugins: LoadedPlugin[]) {
  return {
    name: market.id,
    interface: { displayName: market.title.en },
    plugins: plugins.map(({ metadata }) => ({
      name: metadata.id,
      source: { source: 'local', path: `./plugins/${metadata.id}` },
      policy: { installation: 'AVAILABLE', authentication: 'ON_INSTALL' },
      category: metadata.category,
    })),
  }
}
