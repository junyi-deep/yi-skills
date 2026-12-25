import { useEffect, useRef, useState } from 'react'
import {
  ArrowRightLeft,
  ArrowUpWideNarrow,
  CircleCheck,
  LoaderCircle,
  Info,
  Plus,
  Search,
  SearchX,
  Server,
  ShieldCheck,
  X,
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  addProvider,
  apps,
  checkProvider,
  createState,
  describeMode,
  modes,
  tones,
  validationError,
  visibleRows,
  type AppId,
  type Mode,
  type Provider,
  type Workspace,
} from '../../catalog'
import AppSwitcher from '../../components/app-switcher/index'
import ModePicker from '../../components/mode-picker/index'
import ProviderCard from '../../components/provider-card/index'

export default function Switchboard() {
  const [state, setState] = useState(createState)
  const [app, setApp] = useState<AppId>('claude')
  const [query, setQuery] = useState('')
  const [sorted, setSorted] = useState(false)
  const [open, setOpen] = useState('')
  const [adding, setAdding] = useState(false)
  const [draft, setDraft] = useState('')
  const [error, setError] = useState('')
  const search = useRef<HTMLInputElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const name = useRef<HTMLInputElement>(null)
  const [notices, setNotices] = useState<Record<AppId, string>>({ claude: '', codex: '', dsh: '' })
  const timers = useRef(new Set<number>())

  const desk = state[app]
  const current = apps.find((item) => item.id === app)!
  const rows = visibleRows(desk, query, sorted)
  const healthy = desk.rows.filter((item) => item.latency !== null).length
  const sortHint = sorted ? '恢复默认顺序' : '按连接耗时从低到高排列'
  const addHint = adding ? '取消新增' : '新增演示供应商'
  const AddIcon = adding ? X : Plus

  useEffect(() => {
    const pending = timers.current
    return () => pending.forEach((timer) => window.clearTimeout(timer))
  }, [])
  useEffect(() => {
    if (adding) name.current?.focus()
  }, [adding])

  function update(transform: (desk: Workspace) => Workspace, notice: string) {
    setState((prev) => ({ ...prev, [app]: transform(prev[app]) }))
    setNotices((prev) => ({ ...prev, [app]: notice }))
  }
  function chooseApp(id: AppId) {
    if (id === app) return
    setApp(id)
    setOpen('')
    setQuery('')
    setAdding(false)
    setDraft('')
    setError('')
  }
  function chooseMode(mode: Mode) {
    update((d) => ({ ...d, mode }), '已切换到' + modes.find((m) => m.id === mode)!.label + '模式')
  }
  function check(row: Provider) {
    update((d) => checkProvider(d, row.id, true), '正在检测' + row.label)
    const id = window.setTimeout(() => {
      timers.current.delete(id)
      update((d) => checkProvider(d, row.id, false), row.label + '连接正常')
    }, 850)
    timers.current.add(id)
  }
  function closeForm() {
    setAdding(false)
    setDraft('')
    setError('')
    trigger.current?.focus()
  }
  function save() {
    const invalid = validationError(desk, draft)
    if (invalid) {
      setError(invalid)
      name.current?.focus()
      return
    }
    update((d) => addProvider(d, draft.trim()), '已添加' + draft.trim())
    setQuery('')
    closeForm()
  }
  function resetSearch() {
    setQuery('')
    search.current?.focus()
  }

  return (
    <div
      data-cc-switch=""
      className="flex min-h-dvh flex-col bg-background text-sm text-foreground md:flex-row"
    >
      <aside className="flex flex-col gap-3 px-3 pt-3 md:w-52 md:shrink-0 md:border-r md:border-border md:bg-[var(--yi-rail)] md:p-3">
        <div className="hidden items-center gap-2 px-2 py-3 text-base font-semibold tracking-tight md:flex">
          <span className="grid size-7 place-items-center rounded-lg bg-primary text-primary-foreground">
            <ArrowRightLeft aria-hidden="true" className="size-4" />
          </span>
          切换台
        </div>
        <p className="hidden px-2 pt-3 text-xs text-muted-foreground md:block">应用</p>
        <AppSwitcher active={app} onChoose={chooseApp} />
        <p className="mt-auto hidden items-center gap-2 border-t border-border px-2 pt-3 text-xs text-muted-foreground md:flex">
          <ShieldCheck aria-hidden="true" className="size-4" />
          仅在当前页面生效
        </p>
      </aside>
      <main className="min-w-0 flex-1">
        <div className="mx-auto max-w-[1080px] px-3 py-4 sm:px-6 lg:p-8">
          <header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <h1 className="flex min-w-0 items-center gap-2 text-lg font-semibold tracking-tight">
              {current.label}
              <Badge variant="outline" className="text-xs font-normal text-muted-foreground">
                本地演示
              </Badge>
            </h1>
            <ModePicker active={desk.mode} onChoose={chooseMode} />
          </header>
          <p className="mt-2 flex items-center gap-1.5 text-xs leading-5 text-muted-foreground">
            <Info className={'size-3.5 shrink-0 ' + tones[desk.mode].text} aria-hidden="true" />
            <span className="break-all">{describeMode(desk)}</span>
          </p>
          <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-border pt-5">
            <h2 id="provider-title" className="mr-auto flex items-center gap-2 text-base font-semibold">
              供应商
              <Badge variant="secondary" className="rounded-full tabular-nums">
                {desk.rows.length}
              </Badge>
            </h2>
            <div className="relative order-last w-full min-w-0 sm:order-none sm:w-48">
              <Search
                className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
              />
              <Input
                ref={search}
                className="h-9 rounded-lg bg-card pl-8 pr-9 text-sm pointer-coarse:h-11"
                placeholder="搜索供应商"
                aria-label="搜索供应商"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Escape' && !e.nativeEvent.isComposing) resetSearch()
                }}
              />
              {query && (
                <Button
                  type="button"
                  data-tip="清空搜索"
                  aria-label="清空搜索"
                  variant="ghost"
                  className="absolute right-0 top-1/2 size-8 -translate-y-1/2 p-0 text-muted-foreground pointer-coarse:size-11"
                  onClick={resetSearch}
                >
                  <X aria-hidden="true" />
                </Button>
              )}
            </div>
            <Button
              type="button"
              variant="ghost"
              data-tip={sortHint}
              aria-label={sortHint}
              aria-pressed={sorted}
              className="size-9 p-0 text-muted-foreground aria-pressed:bg-[var(--yi-accent-soft)] aria-pressed:text-primary pointer-coarse:size-11"
              onClick={() => setSorted(!sorted)}
            >
              <ArrowUpWideNarrow aria-hidden="true" />
            </Button>
            <Button
              type="button"
              ref={trigger}
              data-action="add"
              className="h-9 rounded-lg px-3 font-medium hover:brightness-95 pointer-coarse:min-h-11"
              data-tip={addHint}
              aria-label={addHint}
              aria-controls="add-provider"
              aria-expanded={adding}
              onClick={() => (adding ? closeForm() : setAdding(true))}
            >
              <AddIcon aria-hidden="true" />
              {adding ? '收起' : '新增'}
            </Button>
          </div>
          <form
            id="add-provider"
            hidden={!adding}
            className="mt-4 rounded-xl border border-border bg-[var(--yi-rail)] p-3"
            onSubmit={(e) => {
              e.preventDefault()
              save()
            }}
            onKeyDown={(e) => {
              if (e.key === 'Escape' && !e.nativeEvent.isComposing) closeForm()
            }}
          >
            <div className="flex flex-wrap items-center gap-2">
              <Input
                ref={name}
                maxLength={32}
                className="h-9 w-full flex-auto bg-card text-sm sm:w-auto pointer-coarse:h-11"
                placeholder="供应商名称"
                aria-label="供应商名称"
                aria-invalid={!!error}
                aria-describedby={error ? 'provider-error' : undefined}
                value={draft}
                onChange={(e) => {
                  setDraft(e.target.value)
                  setError('')
                }}
              />
              <Button
                type="button"
                className="h-9 rounded-lg pointer-coarse:min-h-11"
                variant="ghost"
                onClick={closeForm}
              >
                取消
              </Button>
              <Button type="submit" className="h-9 rounded-lg pointer-coarse:min-h-11">
                保存
              </Button>
            </div>
            {error && (
              <p id="provider-error" className="mt-1 text-xs text-destructive" role="alert">
                {error}
              </p>
            )}
          </form>
          <section aria-labelledby="provider-title" className="mt-4 grid gap-3">
            {rows.map((row) => (
              <ProviderCard
                key={row.id}
                row={row}
                mode={desk.mode}
                active={row.id === desk.selected}
                open={open === row.id}
                onExpand={() => setOpen(open === row.id ? '' : row.id)}
                onCheck={() => check(row)}
                onChoose={() => update((d) => ({ ...d, selected: row.id }), '已启用' + row.label)}
              />
            ))}
            {!rows.length && (
              <div className="grid justify-items-center gap-3 rounded-xl border border-dashed border-border p-8 text-center text-muted-foreground">
                <SearchX aria-hidden="true" />
                <p>没有匹配的供应商</p>
                <Button
                  type="button"
                  variant="outline"
                  className="h-9 rounded-lg pointer-coarse:min-h-11"
                  onClick={resetSearch}
                >
                  清空筛选
                </Button>
              </div>
            )}
          </section>
          <footer className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
            <p className="flex min-w-0 items-center gap-1.5 break-all">
              <Server className="size-3.5" aria-hidden="true" />
              {healthy} / {desk.rows.length} 可用
            </p>
            <p role="status" className="flex min-w-0 items-center gap-1.5 break-all">
              {notices[app].startsWith('正在检测') ? (
                <LoaderCircle className="size-3.5 shrink-0 motion-safe:animate-spin" aria-hidden="true" />
              ) : (
                notices[app] && <CircleCheck className="size-3.5 shrink-0" aria-hidden="true" />
              )}
              {notices[app]}
            </p>
          </footer>
        </div>
      </main>
    </div>
  )
}
