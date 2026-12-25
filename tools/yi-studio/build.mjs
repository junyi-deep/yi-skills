import ts from 'typescript'
import fs from 'node:fs'
import path from 'node:path'
import { createHash } from 'node:crypto'
import { execFileSync } from 'node:child_process'
import { build } from 'esbuild'
import { compileScript, registerTS, parse as parseVue } from '@vue/compiler-sfc'
import { parse } from 'yaml'
import { publish } from './registry.mjs'

registerTS(() => ts)
const check = process.argv.includes('--check')
const root = 'plugins/yi-ui/assets'
const vendor = 'tools/yi-studio/vendor'
const read = (file) => fs.readFileSync(file, 'utf8')
const get = (file) => read(root + '/' + file)
const json = (file) => JSON.parse(get(file))
const yaml = (file) => parse(get(file))
const list = (directory) =>
  fs
    .readdirSync(root + '/' + directory, { withFileTypes: true })
    .filter((x) => x.isDirectory())
    .map((x) => x.name)
    .sort()
const digest = (text) => createHash('sha256').update(text).digest('hex')
const generated = new Set()
function emit(relative, text) {
  generated.add(relative)
  const file = root + '/' + relative
  if (fs.existsSync(file) && read(file) === text) return
  if (check) throw new Error('文件未同步，请运行 pnpm ui:build 并提交 ' + file)
  fs.mkdirSync(path.dirname(file), { recursive: true })
  fs.writeFileSync(file, text)
}

const versions = json('kit/versions.json')
const version = yaml('../agent-plugin.yaml').version
const deps = JSON.parse(read('package.json')).devDependencies
for (const [pkg, pin] of Object.entries({
  motion: versions.react.motion,
  'motion-v': versions.vue.motion,
  'lucide-react': versions.react.icons,
  '@lucide/vue': versions.vue.icons,
  react: versions.react.engine,
  'react-dom': versions.react.engine,
  vue: versions.vue.engine,
  '@vue/compiler-sfc': versions.vue.engine,
  tailwindcss: versions.tailwindcss,
  '@tailwindcss/cli': versions.tailwindcss,
})) {
  if (deps[pkg] !== pin) throw new Error('请同步 package.json 和 kit/versions.json 中的 ' + pkg)
}
for (const [file, { sha256 }] of Object.entries(JSON.parse(read(vendor + '/lock.json')))) {
  if (digest(read(vendor + '/' + file)) !== sha256) throw new Error('基础组件校验失败 ' + file)
}

const profiles = list('style-profiles').map((id) => ({
  id,
  name:
    { 'cc-switch': 'CC Switch', 'claude-desktop': 'Claude Desktop', chatgpt: 'ChatGPT' }[id] ??
    yaml('style-profiles/' + id + '/style.yaml').name,
}))
const patterns = list('patterns/components').map((id) => {
  const dir = 'patterns/components/' + id
  const meta = yaml(dir + '/component.yaml')
  return {
    id,
    dir,
    type: 'component',
    name: meta.name,
    description: meta.features.join('、'),
    keywords: meta.scenarios,
  }
})
const recipes = yaml('patterns/recipes.yaml').map((x) => ({
  id: x.id,
  type: 'recipe',
  name: x.name,
  description: x.layout,
  keywords: x.scenarios,
  components: x.components,
}))
const pages = []
const templates = []
for (const { id: profile } of profiles) {
  const base = 'style-profiles/' + profile + '/templates'
  for (const name of list(base)) {
    const dir = base + '/' + name
    const meta = json(dir + '/template.json')
    const id = profile === 'cc-switch' ? profile : name === 'conversation' ? 'chatgpt' : name
    templates.push({ id, type: 'template', profile, dir, keywords: [name, profile], ...meta })
    for (const p of list(dir + '/pages')) {
      const folder = dir + '/pages/' + p
      const key = get(folder + '/index.html').match(/data-item="([^"]+)"/)[1]
      pages.push({ id: key, dir: folder })
    }
  }
}
const catalog = [...templates, ...recipes, ...patterns]
if (new Set(catalog.map((x) => x.id)).size !== catalog.length)
  throw new Error('存在重复的 Registry 名称')

const vuePlugin = {
  name: 'vue-sfc',
  setup(builder) {
    builder.onLoad({ filter: /\.vue$/ }, ({ path: file }) => {
      const filename = path.relative(process.cwd(), file)
      const { descriptor, errors } = parseVue(read(file), { filename })
      if (errors.length) throw errors[0]
      const compiled = compileScript(descriptor, {
        id: digest(filename).slice(0, 10),
        inlineTemplate: true,
        templateOptions: { transformAssetUrls: false },
        fs: ts.sys,
      })
      return { contents: compiled.content, loader: 'ts', resolveDir: path.dirname(file) }
    })
  },
}

// 随离线预览分发实际打包依赖的许可。按包名排序，避免本机安装目录进入发布包。
const notices = new Map()
function notice(dir) {
  const pkg = JSON.parse(read(dir + '/package.json'))
  const key = pkg.name + '@' + pkg.version
  if (notices.has(key)) return
  const files = fs
    .readdirSync(dir)
    .filter((file) => /^(license|licence|copying|notice)(\.|$)/i.test(file))
  notices.set(key, [pkg.license, ...files.map((name) => read(dir + '/' + name).trim())].join('\n'))
}

async function bundle(name, stack, contents) {
  const built = await build({
    stdin: { contents, loader: 'tsx', resolveDir: process.cwd() },
    bundle: true,
    metafile: true,
    outfile: 'runtime/' + name + '.js',
    write: false,
    jsx: 'automatic',
    format: 'iife',
    minify: true,
    target: 'es2022',
    legalComments: 'eof',
    alias: { '@': path.resolve(vendor, stack) },
    plugins: stack === 'vue' ? [vuePlugin] : [],
    define: {
      'process.env.NODE_ENV': '"production"',
      __VUE_OPTIONS_API__: 'true',
      __VUE_PROD_DEVTOOLS__: 'false',
      __VUE_PROD_HYDRATION_MISMATCH_DETAILS__: 'false',
    },
  })
  const packages = new Set()
  for (const input of Object.keys(built.metafile.inputs)) {
    const match = input.match(/^(.*node_modules\/(?:@[^/]+\/)?[^/]+)\//)
    if (match) packages.add(match[1])
  }
  for (const dir of packages) notice(dir)
  for (const file of built.outputFiles) emit('runtime/' + path.basename(file.path), file.text)
}
// file:// 下浏览器禁止跨文件引用 SVG。合并同名路径，使用独立前缀避开页面 id。
const symbols = new Map()
for (const { dir } of [{ dir: 'kit' }, ...templates]) {
  if (!fs.existsSync(root + '/' + dir + '/icons.svg')) continue
  for (const [markup, id] of get(dir + '/icons.svg').matchAll(
    /<symbol id="([^"]+)"[\s\S]*?<\/symbol>/g,
  )) {
    if (!symbols.has(id)) symbols.set(id, markup.replace('id="', 'id="yi-icon-'))
  }
}
const sprite =
  '<svg aria-hidden="true" data-yi-sprite width="0" height="0" style="position:absolute">' +
  [...symbols.values()].join('') +
  '</svg>'
emit(
  'kit/sprite.js',
  `// 由模板的 icons.svg 自动合并，使用 pnpm ui:build 更新。
export function ensureIcons() {
  if (!document.querySelector('[data-yi-sprite]')) {
    document.body.insertAdjacentHTML('beforeend', ${JSON.stringify(sprite)})
  }
}
`,
)
const tip = 'import {ensureTips} from "./' + root + '/kit/tooltip.js";ensureTips();'
const css = execFileSync(
  'node_modules/.bin/tailwindcss',
  ['-i', 'tools/yi-studio/styles.css', '--minify'],
  { encoding: 'utf8', maxBuffer: 5e6 },
)
emit('runtime/theme.css', css)
await bundle('studio', 'react', tip + 'import "./tools/yi-studio/playground/main.tsx";')
for (const stack of ['react', 'vue']) {
  const react = stack === 'react'
  const ext = react ? 'tsx' : 'vue'
  const entries = [...pages, ...patterns]
  const imports = entries
    .map(({ dir }, i) => 'import C' + i + ' from "./' + root + '/' + dir + '/index.' + ext + '"')
    .join('\n')
  const components = entries.map(({ id }, i) => JSON.stringify(id) + ':C' + i).join(',')
  const framework = react
    ? 'import {createElement as h,useEffect} from "react"; import {createRoot} from "react-dom/client"; const setup=fn=>useEffect(fn,[]); const render=C=>createRoot(root).render(h(C));'
    : 'import {createApp,h,onMounted} from "vue"; const setup=onMounted; const render=C=>createApp(C).mount(root);'
  const gallery = react
    ? 'function Gallery(){setup(mountGallery);return content()}'
    : 'const Gallery={setup(){setup(mountGallery);return content}}'
  const titles = Object.fromEntries([...recipes, ...patterns].map((x) => [x.id, x.name]))
  const groups = Object.fromEntries(recipes.map((x) => [x.id, x.components]))
  await bundle(
    stack,
    stack,
    `
    ${framework}
    ${tip}
    ${imports}
    import {mountGallery} from "./${root}/patterns/gallery.js"
    import {Button} from "@/components/ui/button"
    const root=document.querySelector("#root")
    const id=root.dataset.item
    const components={${components}}
    const titles=${JSON.stringify(titles)}
    const groups=${JSON.stringify(groups)}
    const theme=new URLSearchParams(location.search).get("theme")
    function content(){
      const icon=h('svg',{'aria-hidden':'true',${react ? 'className' : 'class'}:'icon'},[h('use',{href:'#moon',key:'use'})])
      return h("main",null,[
        h("header",{key:"header"},[h('h1',{key:'title'},titles[id]),h(Button,{key:'mode',id:'theme',variant:'ghost','aria-label':'深色模式','data-tip':'切换深色模式','aria-pressed':'false'},${react ? 'icon' : '()=>icon'})]),
        h("div",{key:"gallery",${react ? 'className' : 'class'}:'gallery'},(groups[id]||[id]).map(name=>h(components[name],{key:name})))])
    }
    ${gallery}
    render(titles[id]?Gallery:components[id])
    if (theme==='dark'||theme==='light') {
      const apply=()=>{document.documentElement.dataset.theme=theme; const trigger=document.querySelector('header #theme[data-tip]'); if (trigger && titles[id]) {trigger.setAttribute('aria-pressed',String(theme==='dark'));trigger.dataset.tip=theme==='dark'?'切换浅色模式':'切换深色模式'}}
      apply();requestAnimationFrame(()=>requestAnimationFrame(apply))
    }`,
  )
  publish({ stack, ext, version, versions, root, get, emit, catalog, profiles })
}
emit(
  'playground/catalog.js',
  'window.YI_CATALOG=' +
    JSON.stringify({ profiles, items: catalog.map(({ dir, components, entry, ...x }) => x) }) +
    ';\n',
)
notice('node_modules/tailwindcss')
notice('node_modules/tw-animate-css')
for (const stack of ['react', 'vue'])
  notices.set('shadcn (' + stack + ')', read(vendor + '/' + stack + '/LICENSE').trim())
emit(
  'runtime/NOTICE.txt',
  '组件工坊与模板预览使用的开源组件\n\n' +
    [...notices.keys()]
      .sort()
      .map((key) => key + '\n' + notices.get(key))
      .join('\n\n') +
    '\n',
)
for (const folder of ['registry', 'playground/react', 'playground/vue']) {
  if (!fs.existsSync(root + '/' + folder)) continue
  for (const file of fs.readdirSync(root + '/' + folder, { recursive: true })) {
    const relative = folder + '/' + file
    if (!fs.statSync(root + '/' + relative).isFile() || generated.has(relative)) continue
    if (check) throw new Error('存在过期产物 ' + relative)
    fs.unlinkSync(root + '/' + relative)
  }
}
console.log(
  `已${check ? '核对' : '构建'} React 与 Vue 各 ${patterns.length} 个组件、${recipes.length} 种页面组合、${templates.length} 个模板，共 ${pages.length} 个模板页面。`,
)
