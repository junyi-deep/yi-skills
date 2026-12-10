import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { Argument, Command, Option } from 'commander'
import { inc, rcompare, validRange } from 'semver'
import { parseDocument } from 'yaml'
import { checkOutputs, generate, writeOutputs } from './generator.js'
import { id } from './metadata.js'
import { normalizeGitRepository, packageName, type TaggedVersion } from './adapters/dsh.js'

const program = new Command().name('marketplace').option('--root <path>', 'marketplace checkout', process.cwd())
const rootDir = () => resolve(program.opts().root)
const git = (root: string, ...args: string[]) => execFileSync('git', args, { cwd: root, encoding: 'utf8' }).trim()

program.command('build').description('generate local manifests and indexes').action(() => {
  const root = rootDir()
  const { files } = generate(root)
  writeOutputs(root, files)
  console.log(`Generated ${files.size} files.`)
})

program.command('validate').description('validate YAML, components, generated manifests and indexes').action(() => {
  const { files, plugins } = generate(rootDir())
  console.log(`Validated ${plugins.length} plugins and ${files.size} generated artifacts.`)
})

program.command('check').description('verify generated files match their sources').action(() => {
  const root = rootDir()
  checkOutputs(root, generate(root).files)
  console.log('Generated files are current.')
})

program.command('bump')
  .argument('<plugin>', 'plugin ID')
  .addArgument(new Argument('<level>').choices(['patch', 'minor', 'major']))
  .description('bump one plugin and regenerate its distribution metadata')
  .action((pluginId: string, level: 'patch' | 'minor' | 'major') => {
    const root = rootDir()
    const plugin = generate(root).plugins.find(entry => entry.metadata.id === id.parse(pluginId))
    if (!plugin) throw new Error(`Unknown plugin: ${pluginId}`)
    const version = inc(plugin.metadata.version, level)
    if (!version) throw new Error(`Cannot bump ${plugin.metadata.version}`)
    const path = join(plugin.root, 'agent-plugin.yaml')
    const previous = readFileSync(path, 'utf8')
    const doc = parseDocument(previous)
    doc.set('version', version)
    writeFileSync(path, doc.toString())
    try {
      writeOutputs(root, generate(root).files)
    } catch (error) {
      writeFileSync(path, previous)
      throw error
    }
    console.log(`Bumped ${pluginId} to ${version}. Update CHANGELOG.md and tag the commit ${pluginId}@${version}.`)
  })

program.command('release')
  .requiredOption('--tag <tag>', 'plugin-id@version tag at HEAD')
  .option('--repository <url>', 'public HTTPS origin')
  .addOption(new Option('--out <path>', 'release output').default('dist/release'))
  .description('generate a commit-pinned Pages index and release notes')
  .action(({ tag, repository, out }: { tag: string; repository?: string; out: string }) => {
    const root = rootDir()
    const local = generate(root)
    checkOutputs(root, local.files)
    const plugin = local.plugins.find(({ metadata }) => `${metadata.id}@${metadata.version}` === tag)
    if (!plugin) throw new Error(`Tag must match a plugin and its version: ${tag}`)
    const commit = git(root, 'rev-parse', 'HEAD')
    if (git(root, 'rev-parse', `refs/tags/${tag}^{commit}`) !== commit) throw new Error(`Tag ${tag} must point at HEAD`)
    if (git(root, 'status', '--porcelain', '--untracked-files=all')) throw new Error('Release requires a clean checkout')
    if ([...local.files.keys()].some(path => !git(root, 'ls-files', '--', path))) {
      throw new Error('Release artifacts and the source they reference must be tracked')
    }
    const source = repository ?? local.market.repository ?? git(root, 'remote', 'get-url', 'origin')
    const gitRepository = normalizeGitRepository(source)
    const versions = new Map<string, TaggedVersion[]>()
    for (const plugin of local.plugins.filter(entry => entry.metadata.distribution.dsh)) {
      const name = plugin.metadata.id
      const tags = git(root, 'tag', '--merged', commit, '--list', `${name}@*`).split('\n').filter(Boolean)
      const tagged = tags.map(ref => {
        const version = ref.slice(name.length + 1)
        const sha = git(root, 'rev-parse', `refs/tags/${ref}^{commit}`)
        const bundle = JSON.parse(git(root, 'show', `${sha}:plugins/${name}/package.json`))
        if (bundle.name !== packageName(plugin) || bundle.version !== version || !validRange(bundle.engines?.dsh) || !bundle.dsh?.bundle?.patch) {
          throw new Error(`Incompatible DSH package at ${ref}`)
        }
        return { version, commit: sha, timestamp: Number(git(root, 'show', '-s', '--format=%ct', sha)), dsh: bundle.engines.dsh }
      })
      if (tagged.length) versions.set(name, tagged.sort((a, b) => rcompare(a.version, b.version)))
    }
    const release = { repository: gitRepository, versions }
    const generated = generate(root, release)
    const output = resolve(root, out)
    if (existsSync(output)) throw new Error(`Release output already exists: ${output}`)
    const changelog = readFileSync(join(root, 'CHANGELOG.md'), 'utf8')
    const notes = changelog.split(/^## /m).find(section => section.split('\n')[0] === tag)
    if (!notes) throw new Error(`Add a CHANGELOG.md section with heading ## ${tag}`)
    mkdirSync(output, { recursive: true })
    writeOutputs(output, generated.files)
    writeFileSync(join(output, 'release-notes.md'), notes.split('\n').slice(1).join('\n').trim() + '\n')
    console.log(`Generated release ${tag} at ${commit} in ${output}.`)
  })

try {
  program.parse()
} catch (error) {
  console.error(error instanceof Error ? error.message : error)
  process.exitCode = 1
}
