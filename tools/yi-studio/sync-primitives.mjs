// 显式更新上游基础组件。日常构建只读取锁定的本地源码。
import { execFileSync } from 'node:child_process'
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { dirname, basename } from 'node:path'
const manifest = {}
const staged = new Map()
const versions = JSON.parse(readFileSync('plugins/yi-ui/assets/kit/versions.json', 'utf8'))
for (const [stack, origin, repo, license] of [
  ['react', 'https://ui.shadcn.com/r/styles', 'shadcn-ui/ui', 'LICENSE.md'],
  ['vue', 'https://www.shadcn-vue.com/r/styles', 'unovue/shadcn-vue', 'LICENSE'],
]) {
  const root = 'tools/yi-studio/vendor/' + stack
  function save(file, content, url) {
    const path = root + '/' + file
    staged.set(path, content)
    manifest[stack + '/' + file] = { url, sha256: createHash('sha256').update(content).digest('hex') }
  }
  const fetchText = (url) =>
    execFileSync('curl', ['--retry', '4', '--retry-all-errors', '--max-time', '30', '-fsSL', url], {
      encoding: 'utf8',
    })
  for (const name of ['button', 'input', 'textarea', 'badge', 'card', 'separator']) {
    const url = origin + '/' + versions[stack].style + '/' + name + '.json'
    for (const file of JSON.parse(fetchText(url)).files) {
      const path = 'components/ui/' + (stack === 'vue' ? name + '/' : '') + basename(file.path)
      save(path, file.content, url)
    }
  }
  const url = 'https://raw.githubusercontent.com/' + repo + '/main/' + license
  save('LICENSE', fetchText(url), url)
}
// 两个上游都下载成功后再写入，避免断网留下半套基础组件。
for (const [file, content] of staged) {
  mkdirSync(dirname(file), { recursive: true })
  writeFileSync(file, content)
}
writeFileSync('tools/yi-studio/vendor/lock.json', JSON.stringify(manifest, null, 2) + '\n')
