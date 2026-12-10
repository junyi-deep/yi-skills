import { existsSync, lstatSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, extname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { Ajv2020 } from 'ajv/dist/2020.js'
import { z } from 'zod'
import { claudeManifest, claudeMarket } from './adapters/claude.js'
import { codexManifest, codexMarket } from './adapters/codex.js'
import { dshEntry, dshManifest, dshMarket, dshPatch, packageName, type ReleaseSource } from './adapters/dsh.js'
import { listPlugins, marketSchema, parseFile, pluginSchema, resolveInside, type LoadedPlugin } from './metadata.js'

const json = (value: unknown) => JSON.stringify(value, null, 2) + '\n'
export const schemas = fileURLToPath(new URL('../../../schemas/', import.meta.url))
const ajv = new Ajv2020()
const portable = ajv.compile(JSON.parse(readFileSync(join(schemas, 'portable-plugin.schema.json'), 'utf8')))
const indexes = JSON.parse(readFileSync(join(schemas, 'marketplace.schema.json'), 'utf8'))
const validateMarket = {
  claude: ajv.compile({ ...indexes.$defs.claude, $defs: indexes.$defs }),
  codex: ajv.compile({ ...indexes.$defs.codex, $defs: indexes.$defs }),
  dsh: ajv.compile({ ...indexes.$defs.dsh, $defs: indexes.$defs }),
}

export function generate(root: string, release?: ReleaseSource) {
  const market = parseFile(marketSchema, resolveInside(root, 'marketplace.yaml'))
  const plugins = listPlugins(root)
  const claude = plugins.filter(plugin => plugin.metadata.distribution.claude)
  const codex = plugins.filter(plugin => plugin.metadata.distribution.codex)
  const dsh = plugins.filter(plugin => plugin.metadata.distribution.dsh)
  const packages = dsh.map(packageName)
  if (new Set(packages).size !== packages.length) throw new Error('Duplicate DSH package name')
  const files = new Map<string, string | Buffer>()
  for (const plugin of plugins) {
    const { metadata } = plugin
    const base = `plugins/${metadata.id}`
    validateImplicitFiles(plugin)
    if (metadata.components.mcp?.implementation) resolveInside(plugin.root, metadata.components.mcp.implementation)
    if (metadata.distribution.claude) files.set(`${base}/.claude-plugin/plugin.json`, json(claudeManifest(plugin)))
    if (metadata.distribution.codex) {
      const manifest = JSON.parse(json(codexManifest(plugin)))
      if (!portable(manifest)) throw new Error(ajv.errorsText(portable.errors))
      files.set(`${base}/plugin.json`, json(manifest))
    }
    if (metadata.distribution.dsh) {
      files.set(`${base}/package.json`, json(dshManifest(plugin)))
      files.set(`${base}/dsh/index.js`, dshEntry(plugin))
      files.set(`${base}/dsh/cordis.patch.yml`, dshPatch(plugin))
      if (metadata.dsh?.icon) {
        const icon = resolveInside(plugin.root, metadata.dsh.icon)
        const extension = extname(icon)
        if (!['.png', '.svg', '.jpg', '.jpeg', '.webp'].includes(extension)) throw new Error(`Invalid DSH icon: ${icon}`)
        if (extension !== extname(metadata.dsh.icon)) throw new Error(`Icon extension mismatch: ${icon}`)
        if (release?.versions.has(metadata.id)) files.set(`dsh-market/icons/${metadata.id}${extension}`, readFileSync(icon))
      }
    }
  }

  const markets = {
    claude: claudeMarket(market, claude),
    codex: codexMarket(market, codex),
    dsh: dshMarket(market, dsh, release),
  }
  for (const platform of ['claude', 'codex', 'dsh'] as const) {
    const validate = validateMarket[platform]
    if (!validate(JSON.parse(json(markets[platform])))) throw new Error(`${platform}: ${ajv.errorsText(validate.errors)}`)
  }
  files.set('.claude-plugin/marketplace.json', json(markets.claude))
  files.set('.agents/plugins/marketplace.json', json(markets.codex))
  files.set('dsh-market/index.json', json(markets.dsh))
  files.set('schemas/agent-plugin.schema.json', json(z.toJSONSchema(pluginSchema)))
  return { files, market, plugins }
}

function validateImplicitFiles({ root, metadata }: LoadedPlugin) {
  const { components, distribution } = metadata
  const defaults = [
    [distribution.claude, 'hooks/hooks.json', components.hooks?.claude],
    [distribution.codex, 'hooks/hooks.json', components.hooks?.codex],
    [distribution.claude, '.mcp.json', components.mcp?.claude],
    [distribution.codex, 'mcp.json', components.mcp?.codex],
  ] as const
  for (const [enabled, file, declared] of defaults) {
    if (enabled && existsSync(join(root, file)) && !declared) {
      throw new Error(`${metadata.id}: declare automatically discovered ${file}`)
    }
    if (enabled && file === 'hooks/hooks.json' && distribution.claude && distribution.codex &&
        existsSync(join(root, file)) && components.hooks?.codex === file) {
      throw new Error(`${metadata.id}: use separate Claude and Codex hooks files`)
    }
  }
}

type GeneratedFiles = ReturnType<typeof generate>['files']

export function writeOutputs(root: string, files: GeneratedFiles) {
  // Preflight every existing ancestor before writing any artifact.
  for (const file of files.keys()) {
    let current = root
    for (const part of file.split('/')) {
      current = join(current, part)
      const entry = lstatSync(current, { throwIfNoEntry: false })
      if (entry?.isSymbolicLink()) throw new Error(`Generated path contains a symbolic link: ${current}`)
      if (entry && (current === join(root, file) ? !entry.isFile() : !entry.isDirectory())) {
        throw new Error(`Generated path has the wrong type: ${current}`)
      }
    }
  }
  for (const [path, data] of files) {
    const destination = join(root, path)
    mkdirSync(dirname(destination), { recursive: true })
    if (!existsSync(destination) || !readFileSync(destination).equals(Buffer.from(data))) writeFileSync(destination, data)
  }
}

export function checkOutputs(root: string, files: GeneratedFiles) {
  const stale = [...files].filter(([path, data]) => {
    try {
      return !readFileSync(resolveInside(root, path)).equals(Buffer.from(data))
    } catch {
      return true
    }
  }).map(([path]) => path)
  if (stale.length) throw new Error(`Missing or stale generated files. Run pnpm marketplace:build.\n${stale.join('\n')}`)
}
