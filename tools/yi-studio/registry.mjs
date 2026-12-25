import fs from 'node:fs'
import path from 'node:path'

const homepage = 'https://github.com/junyi-deep/yi-skills'
const raw = 'https://raw.githubusercontent.com/junyi-deep/yi-skills'
const defaultProfile = 'claude-desktop'
const templateRoot = 'kit'
function sprite(source) {
  return source.replace(
    '<svg ',
    '<svg aria-hidden="true" style="position:absolute" width="0" height="0" ',
  )
}

// 安装到已有项目后没有预览目录的 HTML 路由。保持浏览器的后退、刷新和深链接行为，
// 用查询参数切换同一模板内的页面。宿主也可以直接导入 pages/ 下的独立组件。
function templateEntry(item, ext, pages) {
  const react = ext === 'tsx'
  const main = item.entry.split('/')[1]
  const imports = pages
    .map((page, i) => `import Page${i} from "./pages/${page}/index${react ? '' : '.vue'}"`)
    .join('\n')
  const shared = `${imports}
import { ensureTips } from "../kit/tooltip.js"
import "./style.css"
const pages = { ${pages.map((page, i) => JSON.stringify(page) + ': Page' + i).join(', ')} }
function currentPage() {
  const value = new URLSearchParams(window.location.search).get('yi-page')
  return value && Object.hasOwn(pages, value) ? value as keyof typeof pages : "${main}"
}`
  const scope = `data-yi-style="${item.profile}"`
  return react
    ? `'use client'
import { useEffect, useState } from "react"
${shared}
export default function YiPage() {
  const [page, setPage] = useState<keyof typeof pages>("${main}")
  useEffect(() => { ensureTips(); setPage(currentPage()) }, [])
  const Current = pages[page]
  return <div className="yi-app" ${scope}><Current /></div>
}
`
    : `<script setup lang="ts">
import { onMounted, ref } from "vue"
${shared}
const page = ref<keyof typeof pages>("${main}")
onMounted(() => { ensureTips(); page.value = currentPage() })
</script>
<template><div class="yi-app" ${scope}><component :is="pages[page]" /></div></template>
`
}

function templateStyles(item, get) {
  const root = `:root:has(.yi-app[data-yi-style="${item.profile}"])`
  const tokens = get('style-profiles/' + item.profile + '/tokens.css').replaceAll(':root', root)
  // 将预览主题映射至 shadcn 的语义变量，弹层挂载到 body 时也能取得相同颜色。
  const roles = [
    ...get('kit/theme.css').matchAll(/--color-([a-z-]+): (var\(--yi-[a-z-]+\));/g),
  ].map(([, name, value]) => '  --' + name + ': ' + value + ';')
  return tokens + '\n' + root + ' {\n' + roles.join('\n') + '\n}\n'
}

// 页面组合和模板入口同时用于源码面板与 CLI 安装。把模板里的相对图标变成内联图标，
// 使用方不需要约定 public 目录。共用文件始终写到同一目标，便于 CLI 检测本地修改。
function compose(item, ext) {
  const react = ext === 'tsx'
  const children = item.components.map((name) => '../' + name + '/index' + (react ? '' : '.vue'))
  const imports = children.map((child, i) => 'import Part' + i + ' from "' + child + '"').join('\n')
  const parts = children.map((_, i) => '<Part' + i + ' />').join('\n')
  const inside =
    '<main><header><h1>' +
    item.name +
    '</h1></header><div ' +
    (react ? 'className' : 'class') +
    '="gallery">' +
    parts +
    '</div></main>'
  const cls = 'yi-recipe ' + item.id
  let scripts = imports + '\nimport { ensureTips } from "../kit/tooltip.js"\nimport "./style.css"'
  scripts += '\nimport { mountGallery } from "../kit/gallery.js"'
  const setup =
    "() => { ensureTips(); const recipe = document.querySelector('.yi-recipe." +
    item.id +
    "'); if (recipe instanceof HTMLElement) mountGallery(recipe) }"
  return react
    ? `'use client'
import { useEffect } from "react"
${scripts}
export default function YiPage() {
  useEffect(${setup}, [])
  return <div className="${cls}">${inside}</div>
}
`
    : `<script setup lang="ts">
import { onMounted } from "vue"
${scripts}
onMounted(${setup})
</script>
<template><div class="${cls}">${inside}</div></template>
`
}

function addItem(item, { stack, ext, root, get, versions }) {
  const files = []
  const isTemplate = item.type === 'template'
  const deps = new Set()
  const add = (name, content) => {
    for (const [, primitive] of content.matchAll(/from ['"]@\/components\/ui\/([a-z-]+)['"]/g))
      deps.add(primitive)
    const destination = 'components/yi-ui/' + name
    files.push({
      type: 'registry:file',
      path: 'yi-ui/' + name,
      target: (stack === 'react' ? '@' : '') + destination,
      content,
    })
  }
  let source
  if (isTemplate) {
    const dir = item.dir
    const pages = fs
      .readdirSync(root + '/' + dir + '/pages')
      .filter((name) => fs.existsSync(root + '/' + dir + '/pages/' + name + '/index.' + ext))
      .sort()
    const paths = fs.readdirSync(root + '/' + dir, { recursive: true }).sort()
    for (const local of paths) {
      if (
        !local.endsWith('.' + ext) &&
        !local.endsWith('.ts') &&
        !local.endsWith('.js') &&
        !local.endsWith('.css')
      )
        continue
      const code = get(dir + '/' + local).replaceAll(
        /(?:\.\.\/)+kit\//g,
        path.relative(path.dirname(item.id + '/' + local), 'kit') + '/',
      )
      const linked = code
        .replace(/href="\.\.\/([a-z-]+)\/"/g, (link, name) =>
          pages.includes(name) ? 'href="?yi-page=' + name + '"' : link,
        )
        .replaceAll("'../' + id + '/'", "'?yi-page=' + id")
        .replaceAll('../../../tool-app/pages/workspace/', '/workspace/')
      add(item.id + '/' + local, linked)
    }
    const css = [templateStyles(item, get), get('kit/tooltip.css'), get('kit/controls.css')]
    const page = dir + '/' + item.entry
    for (const [, file] of get(page).matchAll(/href="([^"]+\.css)"/g)) {
      if (
        !file.endsWith('tokens.css') &&
        !file.endsWith('theme.css') &&
        !file.endsWith('icon-tooltip/index.css')
      )
        css.push(get(path.join(path.dirname(page), file)))
    }
    add(item.id + '/style.css', css.join('\n'))
    source = get(page.replace(/html$/, ext))
    add(item.id + '/index.' + ext, templateEntry(item, ext, pages))
  } else {
    for (const name of item.components ?? [item.id]) {
      const from = 'patterns/components/' + name + '/'
      const content = get(from + 'index.' + ext)
        .replaceAll('href="#', 'href="#yi-icon-')
        .replaceAll('../../../kit/', '../kit/')
        .replace('import { ensureTips }', "import '../kit/patterns.css'\nimport { ensureTips }")
      add(name + '/index.' + ext, content)
      if (fs.existsSync(root + '/' + from + 'controller.js'))
        add(
          name + '/controller.js',
          get(from + 'controller.js').replaceAll('../../../kit/', '../kit/'),
        )
      for (const extra of fs.readdirSync(root + '/' + from).sort()) {
        if (extra === 'controller.js' || extra === 'index.' + ext || !extra.match(/\.(ts|js|css)$/))
          continue
        add(name + '/' + extra, get(from + extra).replaceAll('../../../kit/', '../kit/'))
      }
      source = content
    }
    const css = get('patterns/gallery.css').replaceAll(/\bbody\b/g, ':scope')
    const tokens = get('style-profiles/claude-desktop/tokens.css')
      .replace(
        ':root[data-theme="dark"]',
        ':is([data-theme="dark"], .dark) :where(.yi-recipe, [data-component], .icon-tooltip)',
      )
      .replace(':root', ':where(.yi-recipe, [data-component], .icon-tooltip)')
    add(
      'kit/patterns.css',
      tokens +
        '\n' +
        get('kit/tooltip.css') +
        '\n@scope (.yi-recipe, [data-component]) {\n' +
        css +
        '\n}\n',
    )
    if (item.components) {
      add('kit/gallery.js', get('patterns/gallery.js'))
      source = compose(item, ext)
      add(item.id + '/index.' + ext, source)
      add(item.id + '/style.css', '@import "../kit/patterns.css";\n')
    }
  }
  add('kit/tooltip.js', get('kit/tooltip.js'))
  add('kit/sprite.js', get('kit/sprite.js'))
  const dependencies = [(stack === 'react' ? 'motion' : 'motion-v') + '@' + versions[stack].motion]
  if (
    files.some(({ content }) =>
      content.includes(stack === 'react' ? 'lucide-react' : '@lucide/vue'),
    )
  )
    dependencies.push(
      (stack === 'react' ? 'lucide-react' : '@lucide/vue') + '@' + versions[stack].icons,
    )
  if (deps.size) dependencies.push('class-variance-authority')
  if (stack === 'react' && deps.size) dependencies.push('@base-ui/react')
  return { source, files, dependencies, registryDependencies: [...deps].sort() }
}

function preview(item, stack, profiles, get) {
  const head =
    '<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>' +
    item.name +
    '</title>'
  if (item.type === 'template')
    return (
      head +
      `<script>
const url=new URL("../../${item.dir}/${item.entry}",document.baseURI)
url.search=location.search
url.searchParams.set('framework','${stack}')
location.replace(url.href)
</script>`
    )
  return (
    head +
    `<link rel="stylesheet" href="../../runtime/theme.css">
<link rel="stylesheet" href="../../patterns/gallery.css">
<script>
const profile=new URLSearchParams(location.search).get("profile")
const tokens=document.createElement("link")
tokens.rel="stylesheet"
tokens.href="../../style-profiles/"+(${JSON.stringify(profiles.map((x) => x.id))}.includes(profile)?profile:"${defaultProfile}")+"/tokens.css"
document.head.append(tokens)
</script>
<body class="${item.type === 'recipe' ? item.id : 'component'}">
${sprite(get(templateRoot + '/icons.svg'))}
<div id="root" data-item="${item.id}" style="display:contents"></div>
<script src="../../runtime/${stack}.js"></script></body></html>`
  )
}

export function publish(options) {
  const { stack, versions, version, catalog, emit, profiles, get } = options
  const base = 'registry/' + stack + '/'
  const schema =
    stack === 'react' ? 'https://ui.shadcn.com/schema/' : 'https://shadcn-vue.com/schema/'
  const cli = stack === 'react' ? 'shadcn' : 'shadcn-vue'
  const items = []
  for (const item of catalog) {
    const { source, files, ...deps } = addItem(item, options)
    const info = {
      name: item.id,
      type: item.type === 'component' ? 'registry:component' : 'registry:block',
      title: item.name,
      description: item.description,
      ...deps,
    }
    items.push({ ...info, files: files.map(({ content, ...file }) => file) })
    emit(
      base + item.id + '.json',
      JSON.stringify({ $schema: schema + 'registry-item.json', ...info, files }, null, 2) + '\n',
    )
    emit('playground/' + stack + '/' + item.id + '.html', preview(item, stack, profiles, get))
    item[stack] = {
      url: './' + stack + '/' + item.id + '.html',
      source,
      command:
        'npx ' +
        cli +
        '@' +
        versions[stack].cli +
        ' add ' +
        raw +
        '/yi-ui@' +
        version +
        '/plugins/yi-ui/assets/' +
        base +
        item.id +
        '.json',
    }
  }
  emit(
    base + 'registry.json',
    JSON.stringify({ $schema: schema + 'registry.json', name: 'yi-ui', homepage, items }, null, 2) +
      '\n',
  )
}
