import assert from 'node:assert/strict'
import { spawn, spawnSync } from 'node:child_process'
import { existsSync, lstatSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { delimiter, join, resolve } from 'node:path'
import { setTimeout as delay } from 'node:timers/promises'
import { checkOutputs, generate } from '../tools/marketplace-builder/src/generator.js'

const root = process.cwd()
checkOutputs(root, generate(root).files)
const directory = join(root, 'plugins/yi-ui')
const slides = join(root, 'plugins/yi-slides')
const home = mkdtempSync(join(tmpdir(), 'yi-platforms-'))
const expected = readdirSync(join(directory, 'skills')).sort()
const verifyAll = process.env.REQUIRE_PLATFORM_TESTS === '1'

function run(program: string, args: string[], env: NodeJS.ProcessEnv = process.env) {
  const result = spawnSync(program, args, { encoding: 'utf8', env, timeout: 90_000 })
  if (result.error || result.status !== 0) {
    throw new Error(`${program} ${args.join(' ')} failed: ${result.error || result.stderr || result.stdout}`)
  }
  return result.stdout
}

function executable(name: string) {
  return process.env.PATH?.split(delimiter).map(path => resolve(path, name)).find(candidate => existsSync(candidate))
}

function skip(reason: string) {
  if (verifyAll) throw new Error(reason)
  console.log(`SKIP ${reason}`)
}

function testClaude() {
  const claude = executable('claude')
  if (!claude) return skip('Claude Code CLI is unavailable')
  const env = { ...process.env, CLAUDE_CONFIG_DIR: join(home, 'claude') }
  run(claude, ['plugin', 'validate', root, '--strict'], env)
  const report = run(claude, ['plugin', 'validate', directory, '--strict'], env)
  for (const skill of expected) assert.ok(report.includes(`yi-ui:${skill}`))
  for (const command of ['audit', 'build', 'doctor', 'evolve', 'init', 'style', 'template']) assert.ok(report.includes(`commands: yi-ui:${command}`))
  assert.ok(run(claude, ['plugin', 'validate', slides, '--strict'], env).includes('yi-slides:yi-slides'))
  run(claude, ['plugin', 'marketplace', 'add', root], env)
  for (const id of ['yi-ui@yi-skills', 'yi-slides@yi-skills']) {
    run(claude, ['plugin', 'install', id], env)
    assert.ok(run(claude, ['plugin', 'list', '--json'], env).includes(id))
    run(claude, ['plugin', 'uninstall', id], env)
  }
  run(claude, ['plugin', 'marketplace', 'remove', 'yi-skills'], env)
  console.log(`PASS Claude Code ${run(claude, ['--version'], env).trim()} — marketplace, install, ${expected.length + 1} skills, 7 commands, uninstall`)
}

function testCodex() {
  const codex = executable('codex')
  if (!codex) return skip('Codex CLI is unavailable')
  const env = { ...process.env, CODEX_HOME: join(home, 'codex') }
  mkdirSync(env.CODEX_HOME)
  run(codex, ['plugin', 'marketplace', 'add', root, '--json'], env)
  for (const dir of [directory, slides]) {
    const { name, version } = JSON.parse(readFileSync(join(dir, 'plugin.json'), 'utf8'))
    const id = name + '@yi-skills'
    const installed = JSON.parse(run(codex, ['plugin', 'add', id, '--json'], env))
    assert.equal(installed.version, version)
    for (const skill of readdirSync(join(dir, 'skills'))) assert.ok(existsSync(join(installed.installedPath, 'skills', skill, 'SKILL.md')))
    if (dir === slides) assert.ok(existsSync(join(installed.installedPath, 'skills/yi-slides/assets/player.js')))
    assert.ok(JSON.parse(run(codex, ['plugin', 'list', '--json'], env)).installed.some((entry: { name: string; enabled: boolean }) => entry.name === name && entry.enabled))
    run(codex, ['plugin', 'remove', id], env)
  }
  run(codex, ['plugin', 'marketplace', 'remove', 'yi-skills'], env)
  console.log(`PASS ${run(codex, ['--version'], env).trim()} — marketplace, install, shared skills in cache, uninstall`)
}

async function probeProfile(dsh: string, env: NodeJS.ProcessEnv, patch: string, marker: string) {
  const child = spawn(dsh, ['--profile', 'web', '--patch', patch, '--no-open', '--port', '0'], { env, stdio: ['ignore', 'pipe', 'pipe'] })
  let stderr = ''
  let started = false
  child.stderr.on('data', chunk => { stderr += String(chunk) })
  child.stdout.on('data', chunk => { started ||= String(chunk).includes('dsh web:') })
  let failure: Error | undefined
  child.on('error', error => { failure = error })
  const closed = new Promise(resolve => child.on('close', resolve))
  try {
    for (let attempt = 0; attempt < 150 && !failure && child.exitCode === null; attempt++) {
      if (started && existsSync(marker)) return JSON.parse(readFileSync(marker, 'utf8'))
      await delay(140)
    }
    throw new Error(`DSH profile did not start and report its skills: ${failure || stderr}`)
  } finally {
    child.kill('SIGTERM')
    const kill = setTimeout(() => child.kill('SIGKILL'), 4000)
    await closed
    clearTimeout(kill)
    rmSync(marker, { force: true })
  }
}

async function testDsh() {
  const dsh = process.env.DSH_TEST_BIN ?? executable('dsh')
  if (!dsh) return skip('DSH CLI is unavailable')
  if (lstatSync(dsh).size < 65536 && /export DSH_HOME=/.test(readFileSync(dsh, 'utf8'))) {
    return skip('DSH Desktop shim overwrites DSH_HOME. Set DSH_TEST_BIN to a standalone CLI for an isolated run')
  }
  const env = { ...process.env, DSH_HOME: join(home, 'dsh'), DSH_TELEMETRY_DISABLED: '1' }
  for (const dir of [directory, slides]) {
    const pack = JSON.parse(run('npm', ['pack', dir, '--ignore-scripts', '--json', '--pack-destination', home], env))
    const packed: { filename: string } = Array.isArray(pack) ? pack[0] : pack[JSON.parse(readFileSync(join(dir, 'package.json'), 'utf8')).name]
    run(dsh, ['plugin', '--profile', 'web', 'add', join(home, packed.filename), '--ignore-scripts'], env)
  }
  const marker = join(home, 'skills.json')
  const probe = join(home, 'probe.mjs')
  writeFileSync(probe, `import { readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'

export const name = 'yi-smoke'
export const inject = ['skills']
export function apply(ctx) {
  void report(ctx)
}
async function report(ctx) {
  const list = (await ctx.skills.list()).filter(skill => skill.provider === 'yi-ui-skills')
  const loaded = await ctx.skills.get('yi-ui-style-studio')
  const slides = await ctx.skills.get('yi-slides')
  const player = slides && await readFile(join(slides.resourceBase.path, 'assets/player.js'), 'utf8')
  const reference = loaded && await readFile(join(loaded.resourceBase.path, 'references/style-profile-schema.md'), 'utf8')
  await writeFile(${JSON.stringify(marker)}, JSON.stringify({
    slides: Boolean(slides?.content.includes('# HTML 演示稿') && player?.includes('window.yiSlides')),
    names: list.map(skill => skill.name).sort(),
    definition: loaded?.content.includes('# 风格管理') ?? false,
    reference: reference?.includes('风格档案格式') ?? false,
  }))
}
`)
  const patch = join(home, 'probe.yml')
  writeFileSync(patch, JSON.stringify([{ insert: [{ id: 'yi-smoke', name: './probe.mjs' }] }]))
  assert.deepEqual(await probeProfile(dsh, env, patch, marker), { slides: true, names: expected, definition: true, reference: true })
  run(dsh, ['plugin', '--profile', 'web', 'remove', 'dsh-yi-ui'], env)
  run(dsh, ['plugin', '--profile', 'web', 'remove', 'dsh-yi-slides'], env)
  assert.deepEqual(await probeProfile(dsh, env, patch, marker), { slides: false, names: [], definition: false, reference: false })
  console.log(`PASS DSH ${run(dsh, ['--version'], env).trim()} — bundled package install, Web profile startup, catalog and skill body/resource, remove and restart`)
}

try {
  testClaude()
  testCodex()
  await testDsh()
} finally {
  rmSync(home, { recursive: true, force: true })
}
