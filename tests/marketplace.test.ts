import { execFileSync, spawnSync } from 'node:child_process'
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { afterEach, describe, expect, test } from 'vitest'
import { checkOutputs, generate, writeOutputs } from '../tools/marketplace-builder/src/generator.js'
import { resolveInside } from '../tools/marketplace-builder/src/metadata.js'

const temp: string[] = []
const repo = process.cwd()
const fixture = 'example-plugin'
const collect = (path: string) => JSON.parse(readFileSync(path, 'utf8'))

function checkout() {
  const root = mkdtempSync(join(tmpdir(), 'yi-market-'))
  temp.push(root)
  cpSync('marketplace.yaml', join(root, 'marketplace.yaml'))
  cpSync(join('tests/fixtures', fixture), join(root, 'plugins', fixture), { recursive: true })
  return { root, dir: join(root, 'plugins', fixture) }
}

function edit(dir: string, change: (contents: string) => string) {
  const file = join(dir, 'agent-plugin.yaml')
  writeFileSync(file, change(readFileSync(file, 'utf8')))
}

afterEach(() => temp.splice(0).forEach(path => rmSync(path, { recursive: true, force: true })))

describe('marketplace generation', () => {
  test('produces deterministic manifests, with the example absent from the real market', () => {
    const { root, dir } = checkout()
    const { files } = generate(root)
    expect(generate(root).files).toEqual(files)
    writeOutputs(root, files)
    checkOutputs(root, files)
    expect(collect(join(dir, '.claude-plugin/plugin.json'))).toMatchObject({ name: fixture, version: '0.1.0' })
    expect(collect(join(dir, 'plugin.json'))).toMatchObject({ name: fixture, version: '0.1.0' })
    expect(collect(join(dir, 'package.json'))).toMatchObject({ name: 'dsh-example-plugin', version: '0.1.0' })
    expect(collect(join(root, '.agents/plugins/marketplace.json')).plugins[0].source.path).toBe('./plugins/example-plugin')
    expect(collect(join(root, 'dsh-market/index.json')).plugins).toEqual([])
    expect(generate(repo).plugins.map(plugin => plugin.metadata.id)).toEqual(['yi-slides', 'yi-ui'])
  })

  test('rejects invalid versions, paths and skill metadata', () => {
    const { root, dir } = checkout()
    edit(dir, old => old.replace('0.1.0', "'0.1'"))
    expect(() => generate(root)).toThrow(/SemVer/)
    edit(dir, old => old.replace("'0.1'", '0.1.0+test.1').replace('skills/code-review', 'skills/../x'))
    expect(() => generate(root)).toThrow()
    edit(dir, old => old.replace('skills/../x', 'skills/code-review'))
    expect(generate(root).plugins[0].metadata.version).toBe('0.1.0+test.1')
    writeFileSync(join(dir, 'skills/code-review/SKILL.md'), 'body only')
    expect(() => generate(root)).toThrow(/YAML 文件头/)
  })

  test('rejects duplicates, symlink escapes and stale outputs', () => {
    const { root, dir } = checkout()
    cpSync(dir, join(root, 'plugins/zz-duplicate'), { recursive: true })
    expect(() => generate(root)).toThrow(/插件 ID 重复/)
    rmSync(join(root, 'plugins/zz-duplicate'), { recursive: true })
    symlinkSync(join(root, 'marketplace.yaml'), join(dir, 'outside'))
    expect(() => resolveInside(dir, 'outside')).toThrow(/符号链接/)
    const { files } = generate(root)
    writeOutputs(root, files)
    writeFileSync(join(dir, 'plugin.json'), '{}\n')
    expect(() => checkOutputs(root, files)).toThrow(/已过期/)
  })

  test('validates real portable MCP shape and separate hook configuration without running it', () => {
    const { root, dir } = checkout()
    edit(dir, old => old + '  mcp:\n    codex: mcp.json\n  hooks:\n    claude: hooks/hooks.json\n    codex: hooks/codex.json\n')
    const portable = { $schema: 'https://agent-plugins.org/schemas/1.0.0/mcp.schema.json', mcpServers: {
      docs: { type: 'streamable-http', url: 'https://example.test/mcp' },
    } }
    writeFileSync(join(dir, 'mcp.json'), JSON.stringify(portable))
    mkdirSync(join(dir, 'hooks'))
    for (const filename of ['hooks.json', 'codex.json']) {
      writeFileSync(join(dir, 'hooks', filename), JSON.stringify({ hooks: { SessionStart: [{ hooks: [{ type: 'command', command: 'exit 0' }] }] } }))
    }
    const manifest = JSON.parse(String(generate(root).files.get('plugins/example-plugin/plugin.json')))
    expect(manifest.extensions['com.openai'].hooks).toBe('./hooks/codex.json')
    writeFileSync(join(dir, 'mcp.json'), JSON.stringify({ mcpServers: portable.mcpServers }))
    expect(() => generate(root)).toThrow(/mcp.json/)
  })

  test('builds a real git-pinned release at a local tag', { timeout: 30_000 }, () => {
    const { root, dir } = checkout()
    writeOutputs(root, generate(root).files)
    writeFileSync(join(root, 'CHANGELOG.md'), '# Changes\n\n## example-plugin@0.1.1\n\n- Revised fixture.\n\n## example-plugin@0.1.0\n\n- Initial version.\n')
    const git = (...args: string[]) => execFileSync('git', args, { cwd: root, encoding: 'utf8' }).trim()
    git('init', '-q')
    git('add', '.')
    git('-c', 'user.email=test@example.test', '-c', 'user.name=Fixture', 'commit', '-qm', 'Release fixture')
    git('tag', 'example-plugin@0.1.0')
    const first = git('rev-parse', 'HEAD')
    const cli = (...args: string[]) => spawnSync(join(repo, 'node_modules/.bin/tsx'), [
      resolve('tools/marketplace-builder/src/cli.ts'), ...args, '--root', root,
    ], { encoding: 'utf8' })
    expect(cli('dsh', '--check').status).toBe(1)
    expect(cli('dsh').status).toBe(0)
    expect(collect(join(root, 'dsh-market/main/index.json')).plugins[0].versions[0].source)
      .toMatchObject({ commit: first, path: 'plugins/example-plugin' })
    expect(cli('dsh', '--check').status).toBe(0)
    expect(cli('bump', fixture, 'patch').status).toBe(0)
    git('add', '.')
    git('-c', 'user.email=test@example.test', '-c', 'user.name=Fixture', 'commit', '-qm', 'Revise fixture')
    expect(cli('dsh', '--check').status).toBe(1)
    git('tag', 'example-plugin@0.1.1')
    const result = cli('release', '--tag', 'example-plugin@0.1.1', '--repository', 'https://example.test/junyi/market', '--out', 'release')
    expect(result.stderr).toBe('')
    expect(result.status).toBe(0)
    const index = collect(join(root, 'release/dsh-market/index.json'))
    expect(index.plugins[0].versions[0]).toMatchObject({
      version: collect(join(dir, 'package.json')).version,
      engines: { dsh: '>=0.2.3-alpha.4 <0.3.0' },
      source: { type: 'git', commit: git('rev-parse', 'HEAD'), path: 'plugins/example-plugin' },
      publishTimestamp: Number(git('show', '-s', '--format=%ct', 'HEAD')),
    })
    expect(index.plugins[0].versions[1]).toMatchObject({ version: '0.1.0', source: { commit: first } })
    expect(readFileSync(join(root, 'release/release-notes.md'), 'utf8')).toBe('- Revised fixture.\n')
    expect(() => generate(root, { repository: 'https://example.test/market', versions: new Map() })).toThrow(/路径需包含/)
    expect(() => generate(root, { repository: 'https://example.test/junyi/market', versions: new Map([
      [fixture, [{ version: '0.1.0', commit: 'main', timestamp: 1, dsh: '*' }]],
    ]) })).toThrow(/pattern/)
  })

  test('registers the bundled DSH skills with real file-backed resources and lifecycle disposal', async () => {
    const { root, dir } = checkout()
    writeOutputs(root, generate(root).files)
    const { apply } = await import(pathToFileURL(join(dir, 'dsh/index.js')).href)
    let provider: { list(): Promise<{ name: string }[]>; get(candidate: unknown): Promise<{ content: string; resourceBase: { path: string } }> } | undefined
    const disposers: (() => void)[] = []
    apply({
      skills: {
        registerProvider(create: () => typeof provider) {
          provider = create()
          const dispose = () => { provider = undefined }
          disposers.push(dispose)
          return dispose
        },
      },
    })
    const entries = await provider!.list()
    expect(entries.map(skill => skill.name)).toEqual(['example-workflow', 'code-review'])
    const definition = await provider!.get(entries[0])
    expect(definition.content).toMatch(/^阅读 README/)
    expect(definition.resourceBase.path).toContain('/skills/example-workflow')
    disposers.forEach(dispose => dispose())
    expect(provider).toBeUndefined()
  })
})
