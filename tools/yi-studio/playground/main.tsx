import React, { useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { MotionConfig, motion } from 'motion/react'
import {
  ArrowUpRight,
  Code2,
  Eye,
  Monitor,
  Moon,
  Palette,
  PanelLeftClose,
  PanelLeftOpen,
  RotateCw,
  Smartphone,
  Sun,
  Tablet,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Sheet, SheetContent, SheetTitle } from '@/components/ui/sheet'
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { Catalog, groups, identity, type Engine, type Entry, type Filter } from './catalog'
import { CopyControl, Picker, SourcePane } from './controls'
import './style.css'

const engines = [
  { id: 'react', title: 'React' },
  { id: 'vue', title: 'Vue' },
] as const
const modes = [
  { id: 'preview', title: '预览', icon: Eye, tip: '预览交互效果' },
  { id: 'source', title: '源码', icon: Code2, tip: '查看当前框架的源码' },
] as const
const widths = [
  { id: 'desktop', title: '桌面', icon: Monitor, tip: '使用可用宽度', value: '100%' },
  { id: 'tablet', title: '平板', icon: Tablet, tip: '平板预览，最大宽度 768 像素', value: '768px' },
  {
    id: 'mobile',
    title: '手机',
    icon: Smartphone,
    tip: '手机预览，最大宽度 390 像素',
    value: '390px',
  },
] as const

type Mode = (typeof modes)[number]['id']
type Width = (typeof widths)[number]['id']

const initial = new URLSearchParams(location.search)
const compact = window.matchMedia('(max-width: 820px)')

function previewUrl(url: string, profile: string, theme: string) {
  const target = new URL(url, document.baseURI)
  target.searchParams.set('profile', profile)
  target.searchParams.set('theme', theme)
  return target.href
}

function SizeReadout({ frame }: { frame: React.RefObject<HTMLIFrameElement | null> }) {
  const [size, update] = useState('')
  useEffect(() => {
    const observer = new ResizeObserver(
      ([
        {
          contentRect: { width, height },
        },
      ]) => {
        if (width > 0) update(Math.round(width) + ' × ' + Math.round(height))
      },
    )
    if (frame.current) observer.observe(frame.current)
    return () => observer.disconnect()
  }, [frame])
  return <span className="yi-readout">{size}</span>
}

function Studio() {
  const { items, profiles } = window.YI_CATALOG
  const [active, select] = useState(
    () =>
      items.find(
        (item) =>
          item.id === initial.get('item') &&
          (!initial.has('kind') || item.type === initial.get('kind')),
      ) ??
      items.find((item) => item.id === 'cc-switch') ??
      items[0],
  )
  const [query, setQuery] = useState(initial.get('q') ?? '')
  const [filter, setFilter] = useState<Filter>(() => {
    const type = initial.get('filter')
    return type && Object.hasOwn(groups, type) ? (type as Filter) : 'all'
  })
  const [engine, setEngine] = useState<Engine>(initial.get('framework') === 'vue' ? 'vue' : 'react')
  const [mode, setMode] = useState<Mode>(initial.get('view') === 'source' ? 'source' : 'preview')
  const [width, setWidth] = useState<Width>(
    () => widths.find((item) => item.id === initial.get('width'))?.id ?? 'desktop',
  )
  const [dark, setDark] = useState(() =>
    initial.has('theme')
      ? initial.get('theme') === 'dark'
      : matchMedia('(prefers-color-scheme: dark)').matches,
  )
  const [profile, setProfile] = useState(
    () =>
      profiles.find((p) => p.id === initial.get('profile'))?.id ?? active.profile ?? profiles[0].id,
  )
  const [isMobile, setMobile] = useState(compact.matches)
  const [collapsed, setCollapsed] = useState(false)
  const [reload, setReload] = useState(0)
  const [directoryOpen, setDirectoryOpen] = useState(false)
  const sidebar = useRef<HTMLButtonElement>(null)
  const frame = useRef<HTMLIFrameElement>(null)
  const currentProfile = active.profile || profile
  const theme = dark ? 'dark' : 'light'
  const selected = active[engine]
  const url = previewUrl(selected.url, currentProfile, theme)
  const widthStyle = widths.find((size) => size.id === width)?.value
  const version = identity(active) + ':' + engine

  function showDirectory() {
    setDirectoryOpen(true)
  }

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    document.documentElement.classList.toggle('dark', dark)
    document.title = active.name + ' · yi-ui 组件工坊'
    // 文件双击打开时部分浏览器不允许更新地址栏，保留当前会话即可。
    try {
      const target = new URL(location.href)
      const values = {
        item: active.id,
        kind: active.type,
        framework: engine,
        theme,
        profile,
        width,
        view: mode,
        q: query,
        filter: filter === 'all' ? '' : filter,
      }
      for (const [name, value] of Object.entries(values)) {
        if (value) target.searchParams.set(name, value)
        else target.searchParams.delete(name)
      }
      history.replaceState(null, '', target.href)
    } catch {
      /* 保留浏览器原地址 */
    }
  }, [active, dark, theme, engine, profile, width, mode, query, filter])

  useEffect(() => {
    const resize = () => {
      setMobile(compact.matches)
      if (!compact.matches) setDirectoryOpen(false)
    }
    const shortcut = (event: KeyboardEvent) => {
      if (event.isComposing || event.altKey || document.querySelector('.yi-fallback')) return
      const editing =
        event.target instanceof HTMLElement &&
        event.target.matches('input, textarea, [contenteditable=true]')
      if (
        !((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') &&
        !(event.key === '/' && !editing && !event.metaKey && !event.ctrlKey)
      )
        return
      event.preventDefault()
      if (compact.matches && !document.querySelector('.yi-drawer')) showDirectory()
      setCollapsed(false)
      requestAnimationFrame(() => {
        const input = document.querySelector<HTMLInputElement>('[data-catalog-search]')
        input?.focus()
        input?.select()
      })
    }
    compact.addEventListener('change', resize)
    document.addEventListener('keydown', shortcut)
    return () => {
      compact.removeEventListener('change', resize)
      document.removeEventListener('keydown', shortcut)
    }
  }, [])

  function closeDrawer() {
    setDirectoryOpen(false)
  }

  function choose(item: Entry) {
    select(item)
    if (isMobile) closeDrawer()
  }

  const library = (
    <Catalog
      active={active}
      filter={filter}
      query={query}
      mobile={isMobile}
      onFilter={setFilter}
      onSearch={setQuery}
      onSelect={choose}
      onClose={closeDrawer}
    />
  )
  const sidebarHint = isMobile ? '打开目录' : collapsed ? '展开目录' : '收起目录'
  const themeHint = dark ? '切换浅色模式' : '切换深色模式'

  return (
    <div className="yi-studio flex min-w-0" data-theme={theme}>
      {isMobile ? (
        <Sheet open={directoryOpen} onOpenChange={setDirectoryOpen}>
          <SheetContent
            side="left"
            finalFocus={sidebar}
            initialFocus={() => document.querySelector<HTMLInputElement>('[data-catalog-search]')}
            className="yi-drawer yi-studio"
            data-theme={theme}
            showCloseButton={false}
          >
            <SheetTitle className="sr-only">资源目录</SheetTitle>
            {library}
          </SheetContent>
        </Sheet>
      ) : (
        <aside hidden={collapsed}>{library}</aside>
      )}
      <main className="yi-stage min-w-0 flex-1">
        <header className="yi-gallery-title flex items-center">
          <Button
            size="icon"
            variant="ghost"
            className="yi-btn"
            aria-label={sidebarHint}
            data-tip={sidebarHint}
            ref={sidebar}
            onClick={() => (isMobile ? showDirectory() : setCollapsed(!collapsed))}
          >
            {isMobile || collapsed ? (
              <PanelLeftOpen aria-hidden="true" />
            ) : (
              <PanelLeftClose aria-hidden="true" />
            )}
          </Button>
          <span className="yi-rule" aria-hidden="true" />
          <Badge variant="secondary" className="yi-kind">
            {groups[active.type]}
          </Badge>
          <h1 className="truncate" aria-live="polite">
            {active.name}
          </h1>
          <Picker<Engine>
            label="框架"
            options={[...engines]}
            selected={engine}
            onChange={setEngine}
            className="yi-engine"
          />
          <CopyControl key={version} value={selected.command} />
        </header>
        <div className="yi-actions flex items-center">
          <Picker<Mode>
            label="查看方式"
            options={[...modes]}
            selected={mode}
            onChange={setMode}
            className="yi-view"
          />
          <div className="yi-spacer" />
          {active.profile ? (
            <span className="yi-bound">
              <Palette aria-hidden="true" />
              <span className="truncate">
                {profiles.find((item) => item.id === active.profile)?.name ?? active.profile}
              </span>
            </span>
          ) : (
            <Select
              value={profile}
              onValueChange={(value) => {
                if (value) setProfile(value)
              }}
              items={profiles.map((p) => ({ value: p.id, label: p.name }))}
            >
              <SelectTrigger className="yi-style" aria-label="预览风格" data-tip="切换预览风格">
                <Palette aria-hidden="true" />
                <SelectValue className="truncate" />
              </SelectTrigger>
              <SelectContent
                className="min-w-40 rounded-xl border border-border p-1 shadow-lg"
                alignItemWithTrigger={false}
                align="end"
              >
                {profiles.map((item) => (
                  <SelectItem key={item.id} value={item.id} data-tip={'预览' + item.name + '风格'}>
                    {item.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
          {mode === 'preview' && (
            <>
              <span className="yi-rule" aria-hidden="true" />
              <Picker<Width>
                label="预览尺寸"
                options={[...widths]}
                selected={width}
                onChange={setWidth}
                className="yi-sizes"
              />
              <span className="yi-rule" aria-hidden="true" />
              <Button
                size="icon"
                variant="ghost"
                className="yi-btn"
                aria-label="重新加载预览"
                data-tip="重新加载预览"
                onClick={() => setReload(reload + 1)}
              >
                <motion.span
                  initial={false}
                  animate={{ rotate: reload * 360 }}
                  transition={{ duration: 0.3 }}
                >
                  <RotateCw aria-hidden="true" />
                </motion.span>
              </Button>
              <a
                className="yi-btn yi-external"
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="在新标签页打开预览"
                data-tip="在新标签页打开预览"
              >
                <ArrowUpRight aria-hidden="true" />
              </a>
            </>
          )}
          <Button
            size="icon"
            variant="ghost"
            className="yi-btn"
            aria-label={themeHint}
            data-tip={themeHint}
            onClick={() => setDark(!dark)}
          >
            <motion.span
              key={theme}
              initial={{ rotate: -30 }}
              animate={{ rotate: 0 }}
              transition={{ duration: 0.17 }}
            >
              {dark ? <Sun aria-hidden="true" /> : <Moon aria-hidden="true" />}
            </motion.span>
          </Button>
        </div>
        <div className="yi-bench">
          <div className="yi-viewport" hidden={mode !== 'preview'} style={{ maxWidth: widthStyle }}>
            <iframe title="交互预览" key={reload} ref={frame} src={url} />
          </div>
          {mode === 'source' && (
            <SourcePane
              key={version}
              code={selected.source}
              filename={active.id + (engine === 'vue' ? '.vue' : '.tsx')}
            />
          )}
        </div>
        <footer className="yi-caption flex items-center">
          <span className="truncate">{active.description || active.id}</span>
          {mode === 'preview' && <SizeReadout key={reload} frame={frame} />}
        </footer>
      </main>
    </div>
  )
}

const root = document.getElementById('root')
if (root)
  createRoot(root).render(
    <MotionConfig reducedMotion="user">
      {window.YI_CATALOG?.items?.length && window.YI_CATALOG.profiles.length ? (
        <Studio />
      ) : (
        <p role="alert">目录未加载，请检查组件工坊构建产物。</p>
      )}
    </MotionConfig>,
  )
