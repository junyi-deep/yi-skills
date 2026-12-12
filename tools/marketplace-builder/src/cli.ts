import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { Argument, Command, Option } from 'commander'
import { inc, rcompare, validRange } from 'semver'
import { parseDocument } from 'yaml'
import { checkOutputs, generate, writeOutputs } from './generator.js'
import { id } from './metadata.js'
import { normalizeGitRepository, packageName, type TaggedVersion } from './adapters/dsh.js'

const program = new Command().name('marketplace').option('--root <path>', '插件市场所在目录', process.cwd())
const rootDir = () => resolve(program.opts().root)
const git = (root: string, ...args: string[]) => execFileSync('git', args, { cwd: root, encoding: 'utf8' }).trim()

program.command('dsh').option('--check', '只校验主分支索引').description('按插件最近一次提交生成 DSH 订阅索引')
  .action(({ check }: { check?: boolean }) => {
    const root = rootDir()
    const local = generate(root)
    checkOutputs(root, local.files)
    if (!local.market.repository) throw new Error('请在 marketplace.yaml 配置 repository')
    if (git(root, 'rev-parse', '--is-shallow-repository') === 'true') throw new Error('请获取完整 Git 历史后再生成索引')
    const versions = new Map<string, TaggedVersion[]>()
    for (const { metadata } of local.plugins) {
      if (!metadata.distribution.dsh) continue
      const path = `plugins/${metadata.id}`
      if (git(root, 'status', '--porcelain', '--', path)) throw new Error(`请先提交 ${path} 的变更`)
      const [commit, time] = git(root, 'log', '-1', '--format=%H %ct', '--', path).split(' ')
      if (!commit) throw new Error(`未找到 ${path} 的提交`)
      versions.set(metadata.id, [{
        version: metadata.version, commit, timestamp: Number(time), dsh: metadata.compatibility.dsh!,
      }])
    }
    const { files } = generate(root, { repository: local.market.repository, versions })
    const index = new Map<string, string | Buffer>()
    for (const [path, data] of files) {
      if (path.startsWith('dsh-market/')) index.set(path.replace('dsh-market/', 'dsh-market/main/'), data)
    }
    if (check) {
      try { checkOutputs(root, index) } catch (error) {
        throw new Error('主分支索引已过期，请运行 pnpm marketplace:dsh', { cause: error })
      }
    } else writeOutputs(root, index)
    console.log(`DSH 主分支索引包含 ${versions.size} 个插件。`)
  })

program.command('build').description('生成本地清单与索引').action(() => {
  const root = rootDir()
  const { files } = generate(root)
  writeOutputs(root, files)
  console.log(`已生成 ${files.size} 个文件。`)
})

program.command('validate').description('校验 YAML、组件、平台清单与市场索引').action(() => {
  const { files, plugins } = generate(rootDir())
  console.log(`已校验 ${plugins.length} 个插件和 ${files.size} 个生成产物。`)
})

program.command('check').description('检查生成文件是否与源文件一致').action(() => {
  const root = rootDir()
  checkOutputs(root, generate(root).files)
  console.log('生成文件已与源文件同步。')
})

program.command('bump')
  .argument('<plugin>', '插件 ID')
  .addArgument(new Argument('<level>').choices(['patch', 'minor', 'major']))
  .description('提升插件版本并重新生成分发元数据')
  .action((pluginId: string, level: 'patch' | 'minor' | 'major') => {
    const root = rootDir()
    const plugin = generate(root).plugins.find(entry => entry.metadata.id === id.parse(pluginId))
    if (!plugin) throw new Error(`未找到插件 ${pluginId}`)
    const version = inc(plugin.metadata.version, level)
    if (!version) throw new Error(`无法提升版本 ${plugin.metadata.version}`)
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
    console.log(`已将 ${pluginId} 提升到 ${version}。请更新 CHANGELOG.md，并给提交加上 ${pluginId}@${version} 标签。`)
  })

program.command('release')
  .requiredOption('--tag <tag>', '指向 HEAD 的插件 ID@版本标签')
  .option('--repository <url>', '公开的 HTTPS 仓库地址')
  .addOption(new Option('--out <path>', '发布产物目录').default('dist/release'))
  .description('生成固定到提交的 Pages 索引与发布说明')
  .action(({ tag, repository, out }: { tag: string; repository?: string; out: string }) => {
    const root = rootDir()
    const local = generate(root)
    checkOutputs(root, local.files)
    const plugin = local.plugins.find(({ metadata }) => `${metadata.id}@${metadata.version}` === tag)
    if (!plugin) throw new Error(`标签 ${tag} 必须与插件 ID 及版本匹配`)
    const commit = git(root, 'rev-parse', 'HEAD')
    if (git(root, 'rev-parse', `refs/tags/${tag}^{commit}`) !== commit) throw new Error(`标签 ${tag} 必须指向 HEAD`)
    if (git(root, 'status', '--porcelain', '--untracked-files=all')) throw new Error('发布需要干净的 Git 工作区')
    if ([...local.files.keys()].some(path => !git(root, 'ls-files', '--', path))) {
      throw new Error('发布产物及其引用的源文件必须纳入 Git 跟踪')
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
          throw new Error(`${ref} 对应的 DSH 插件包不兼容`)
        }
        return { version, commit: sha, timestamp: Number(git(root, 'show', '-s', '--format=%ct', sha)), dsh: bundle.engines.dsh }
      })
      if (tagged.length) versions.set(name, tagged.sort((a, b) => rcompare(a.version, b.version)))
    }
    const release = { repository: gitRepository, versions }
    const generated = generate(root, release)
    const output = resolve(root, out)
    if (existsSync(output)) throw new Error(`发布产物目录已存在 ${output}`)
    const changelog = readFileSync(join(root, 'CHANGELOG.md'), 'utf8')
    const notes = changelog.split(/^## /m).find(section => section.split('\n')[0] === tag)
    if (!notes) throw new Error(`请在 CHANGELOG.md 添加标题为 ## ${tag} 的章节`)
    mkdirSync(output, { recursive: true })
    writeOutputs(output, generated.files)
    writeFileSync(join(output, 'release-notes.md'), notes.split('\n').slice(1).join('\n').trim() + '\n')
    console.log(`已在 ${output} 生成 ${tag} 的发布产物，对应提交 ${commit}。`)
  })

try {
  program.parse()
} catch (error) {
  console.error(error instanceof Error ? error.message : error)
  process.exitCode = 1
}
