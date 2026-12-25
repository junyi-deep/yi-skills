import React, { useEffect, useRef } from 'react'
import {
  Activity, Blocks, ChartNoAxesCombined, CircleCheck, CodeXml, Columns2, Command, FileCode,
  FolderTree, GalleryVerticalEnd, Globe2, Layers, ListChecks, ListFilter, MessageSquare,
  MousePointer2, Paperclip, PanelsTopLeft, Search, Settings2, SlidersHorizontal, SquareTerminal,
  Table2, TextCursorInput, ToggleLeft, X, type LucideIcon,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

export const groups = { template: '模板', recipe: '页面组合', component: '组件' }
type Kind = keyof typeof groups
export type Filter = 'all' | Kind
export type Engine = 'react' | 'vue'
type Variant = { url: string; source: string; command: string }
export type Entry = {
  type: Kind
  id: string
  name: string
  description: string
  keywords: string[]
  profile?: string
} & Record<Engine, Variant>

declare global {
  interface Window {
    YI_CATALOG: { items: Entry[]; profiles: { id: string; name: string }[] }
  }
}

const groupKeys = Object.keys(groups) as Kind[]
export const identity = (item: Entry) => item.type + '/' + item.id

const icons: [RegExp, LucideIcon][] = [
  [/cc-switch/, SlidersHorizontal], [/website|product|launch/, Globe2],
  [/conversation|message|chat|reasoning|stream/, MessageSquare], [/guide|code|diff|json/, FileCode],
  [/terminal|developer|log/, SquareTerminal], [/tree|breadcrumb/, FolderTree],
  [/model-picker|search|cascade|select|tabs|segment/, ListFilter], [/attachment/, Paperclip],
  [/chart|analytics|trend|heatmap|comparison/, ChartNoAxesCombined], [/data-table|pagination/, Table2],
  [/check|confirm|async-action/, CircleCheck], [/usage|timeline|progress/, Activity],
  [/range|toggle|switch/, ToggleLeft], [/number-field|tags/, TextCursorInput],
  [/preferences|settings/, Settings2], [/split-view/, Columns2], [/shortcut|command/, Command],
  [/toast|drawer|dialog|disclosure|preview-card|menu/, PanelsTopLeft],
  [/list|sortable|task|selection-tools/, ListChecks], [/tool-app|workspace/, Layers],
  [/click|action/, MousePointer2], [/component/, CodeXml],
]

function itemIcon(item: Entry) {
  return icons.find(([pattern]) => pattern.test(item.id))?.[1] ??
    ({ template: PanelsTopLeft, recipe: GalleryVerticalEnd, component: Blocks })[item.type]
}

const filters: [Filter, string][] = [['all', '全部'], ['template', '模板'], ['recipe', '组合'], ['component', '组件']]

interface CatalogProps {
  active: Entry
  filter: Filter
  query: string
  onSearch: (value: string) => void
  onFilter: (value: Filter) => void
  onSelect: (value: Entry) => void
  onClose: () => void
  mobile: boolean
}

export function Catalog({ active, filter, query, onSearch, onFilter, onSelect, onClose, mobile }: CatalogProps) {
  const results = useRef<HTMLElement>(null)
  const search = useRef<HTMLInputElement>(null)
  const words = query.toLocaleLowerCase().trim().split(/\s+/)
  const { items, profiles } = window.YI_CATALOG
  const visible = items.filter(item => {
    if (filter !== 'all' && item.type !== filter) return false
    const terms = [item.id, item.name, item.description, groups[item.type], item.profile,
      profiles.find(p => p.id === item.profile)?.name, ...(item.keywords ?? [])].join(' ').toLocaleLowerCase()
    return words.every(word => terms.includes(word))
  })
  const sections = groupKeys.map(kind => ({ kind, entries: visible.filter(item => item.type === kind) }))
  const first = sections.find(section => section.entries.length)?.entries[0]

  useEffect(() => {
    results.current?.querySelector('[aria-current]')?.scrollIntoView({block: 'nearest'})
  }, [active])

  function move(event: React.KeyboardEvent, direction: number) {
    const buttons = Array.from(results.current?.querySelectorAll<HTMLButtonElement>('button[data-item]') ?? [])
    if (!buttons.length) return
    event.preventDefault()
    const index = buttons.findIndex(button => button === document.activeElement)
    const target = index === -1 ? (direction < 0 ? buttons.length - 1 : 0)
      : (index + direction + buttons.length) % buttons.length
    buttons[target].focus()
  }

  function clear() {
    onSearch('')
    search.current?.focus()
  }

  return <div className="yi-library">
    <div className="yi-brand flex items-center">
      <span className="yi-symbol" aria-hidden="true"><i/><i/><i/></span>
      <span className="yi-sign">yi-ui</span>
      <span className="yi-brand-divider" aria-hidden="true"/>
      <span className="yi-subtitle">组件工坊</span>
      {mobile && <Button variant="ghost" size="icon" className="yi-btn yi-close" onClick={onClose}
        aria-label="关闭目录" data-tip="关闭目录"><X aria-hidden="true"/></Button>}
    </div>
    <div className="yi-query">
      <Search aria-hidden="true"/>
      <Input ref={search} data-catalog-search="" type="text" role="searchbox" value={query}
        placeholder="搜索组件或页面" aria-label="搜索模板、组件和页面组合" autoComplete="off"
        onChange={e => onSearch(e.target.value)}
        onKeyDown={e => {
          if (e.nativeEvent.isComposing) return
          if (e.key === 'Escape' && query) { e.preventDefault(); clear() }
          if (e.key === 'ArrowDown' || e.key === 'ArrowUp') move(e, e.key === 'ArrowDown' ? 1 : -1)
          if (e.key === 'Enter' && first) {
            // 关闭移动目录会把焦点还给入口。避免本次回车再次激活该按钮。
            e.preventDefault()
            onSelect(first)
          }
        }}/>
      {query ? <Button variant="ghost" size="icon" className="yi-btn yi-clear" aria-label="清除搜索" data-tip="清除搜索" onClick={clear}>
        <X aria-hidden="true"/>
      </Button> : !mobile && <kbd aria-hidden="true">{/mac/i.test(navigator.platform) ? '⌘ K' : 'Ctrl K'}</kbd>}
    </div>
    <div className="yi-filters" role="group" aria-label="按类型筛选">
      {filters.map(([key, label]) => <Button key={key} variant="ghost" className="yi-filter"
        aria-pressed={key === filter} onClick={() => {
          onFilter(key)
          results.current?.scrollTo({ top: 0 })
        }}>{label}</Button>)}
    </div>
    <nav className="yi-results" ref={results} aria-label="资源目录" onKeyDown={event => {
      if (event.key === 'ArrowDown' || event.key === 'ArrowUp') move(event, event.key === 'ArrowDown' ? 1 : -1)
    }}>
      {sections.map(({ kind, entries }) => entries.length > 0 && <section key={kind}>
        <h2>{groups[kind]}<span>{entries.length}</span></h2>
        {entries.map(item => {
          const Icon = itemIcon(item)
          return <Button variant="ghost" key={identity(item)} data-item={identity(item)}
            aria-current={item === active ? 'true' : undefined} aria-label={item.name}
            className="yi-entry" data-tip={'查看' + item.name} onClick={() => onSelect(item)}>
            <Icon aria-hidden="true"/><span className="truncate">{item.name}</span>
          </Button>
        })}
      </section>)}
      {!visible.length && <div className="yi-empty">
        <p>没有匹配的内容</p>
        <Button variant="outline" className="yi-reset" onClick={() => { onFilter('all'); clear() }}>清除筛选</Button>
      </div>}
    </nav>
    <div className="yi-total" aria-live="polite">
      {query || filter !== 'all' ? '找到 ' + visible.length + ' 项' : items.length + ' 项资源'}
    </div>
  </div>
}
