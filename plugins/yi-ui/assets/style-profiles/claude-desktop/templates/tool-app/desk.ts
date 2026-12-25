/** 两端只共享状态与行为。视图、焦点和动画分别由 React 与 Vue 组件渲染。 */
export const modes = [
  {
    id: 'balanced',
    title: '均衡',
    model: 'Sonnet 4.6',
    detail: '兼顾推理深度和速度',
    response:
      '先按目标、现状和下一步整理。把已知事实与待确认问题分别记录，再选择一个可以独立完成的小步骤。',
  },
  {
    id: 'brief',
    title: '简洁',
    model: 'Haiku 4.5',
    detail: '简短直接，适合快速提问',
    response: '建议先写清目标，再列出一件现在能做的事。',
  },
  {
    id: 'detailed',
    title: '深入',
    model: 'Opus 4.6',
    detail: '逐步拆解复杂的任务',
    response:
      '先明确这项工作的目标和交付物。接下来核对已有材料、缺失信息与可能的约束。把任务拆成小步，为每一步标出负责人和完成条件。',
  },
]
export const prompts = ['梳理今天的工作', '整理一份阅读笔记', '为项目列出下一步']
export const projects = ['编辑工作台', '阅读笔记']
export const layouts = [
  {
    id: 'conversation',
    legacy: 'Conversation',
    label: '对话',
    summary: '消息与输入框',
    hint: '对话和输入框沿同一阅读轴排列。',
  },
  {
    id: 'master-detail',
    legacy: 'Master detail',
    label: '列表与详情',
    summary: '列表与详情面板',
    hint: '所选记录的详情显示在列表旁。',
  },
  {
    id: 'settings',
    legacy: 'Settings',
    label: '设置',
    summary: '分组配置',
    hint: '相关设置分组后按顺序纵向排列。',
  },
]
export const sections = [
  ['workspace', '工作区'],
  ['foundations', '设计基础'],
  ['components', '组件'],
  ['feedback', '反馈与动效'],
  ['settings', '设置'],
]
export const themes = [
  ['system', '跟随系统'],
  ['light', '浅色'],
  ['dark', '深色'],
]
export const movements = [
  ['system', '跟随系统'],
  ['reduce', '减少动效'],
]
const swatches = [
  ['背景', 'canvas'],
  ['面板', 'panel'],
  ['正文', 'ink'],
  ['强调色', 'accent'],
  ['警示色', 'danger'],
]
const defaults = { name: '研究工作区', layout: 'conversation', restore: true }
interface Prefs {
  theme?: string
  motion?: string
  workspace?: typeof defaults
}
export type Notice = { state: 'loading' | 'error' | 'check' | 'stop' | 'changed'; text: string }
const key = 'yi-ui-playground'
function read(): Prefs {
  try {
    const p = JSON.parse(localStorage.getItem(key) || '{}')
    return p && typeof p === 'object' ? p : {}
  } catch {
    return {}
  }
}
function store<T extends object>(initial: T) {
  let value = initial
  const listeners = new Set<() => void>()
  function patch(changes: Partial<T>) {
    value = { ...value, ...changes }
    listeners.forEach((fn) => fn())
  }
  return {
    get: () => value,
    patch,
    subscribe(fn: () => void) {
      listeners.add(fn)
      return () => {
        listeners.delete(fn)
      }
    },
  }
}

const initialThreads = [
  [1, '项目文档初稿', '把会议结论按背景、范围和验收标准写成草稿。'],
  [5, '本周待跟进事项', '周三前确认打样时间，周五收集试用反馈。'],
  [16, '界面评审笔记', '检查窄屏侧栏、键盘顺序和搜索返回位置。'],
  [96, '访谈摘要', '把访谈按使用场景整理，保留受访者的原话。'],
  [480, '发布检查表', '核对交付清单、安装入口和发布说明。'],
] as const
export const periods = [
  ['day', '最近一天'],
  ['week', '最近一周'],
  ['all', '全部时间'],
]
type Thread = { id: number; updated: number; title: string; messages: { role: string; text: string }[] }
export function createDesk() {
  let nextId = initialThreads.length as number
  const initial = {
    theme: 'system',
    motion: 'system',
    dark: false,
    // 首次渲染就读取偏好，避免在挂载回调执行之前启动欢迎语和图标动效。
    reduced:
      typeof matchMedia === 'undefined' ||
      matchMedia('(prefers-reduced-motion: reduce)').matches ||
      read().motion === 'reduce',
    mobile: false,
    rail: true,
    project: projects[0],
    mode: modes[0],
    draft: '',
    pending: false,
    search: false,
    query: '',
    selected: -1,
    active: null as Thread | null,
    catalog: null as 'library' | 'explore' | null,
    pinned: [] as number[],
    period: 'day',
    threads: initialThreads.map(([hours, title, text], id): Thread => ({
      id,
      updated: Date.now() - hours * 3600000,
      title,
      messages: [{ role: 'assistant', text }],
    })),
    notice: null as Notice | null,
    files: [] as string[],
    creating: false,
    projectOpen: true,
    historyOpen: true,
    workspace: defaults,
    layoutText: layouts[0].label,
    invalid: false,
    saved: null as Notice | null,
    request: null as Notice | null,
    palette: [] as string[][],
    toast: '',
    page: 'workspace',
    command: false,
    menu: false,
    reset: false,
    advanced: false,
    tests: false,
    activity: false,
    sampleUrl: '',
  }
  const { get, patch, subscribe } = store(initial)
  let replyTimer: ReturnType<typeof setTimeout>
  let toastTimer: ReturnType<typeof setTimeout>
  let requestTimer: ReturnType<typeof setTimeout>
  function toast(text: string) {
    clearTimeout(toastTimer)
    patch({ toast: text })
    toastTimer = setTimeout(() => patch({ toast: '' }), 3300)
  }
  function appearance(theme = get().theme, motion = get().motion) {
    const root = document.documentElement
    const dark =
      theme === 'dark' || (theme === 'system' && matchMedia('(prefers-color-scheme:dark)').matches)
    const reduced = motion === 'reduce' || matchMedia('(prefers-reduced-motion:reduce)').matches
    root.dataset.theme = dark ? 'dark' : 'light'
    root.dataset.motion = motion
    const palette = swatches.map(([label, role]) => [
      label,
      getComputedStyle(root)
        .getPropertyValue('--yi-' + role)
        .trim()
        .toUpperCase(),
    ])
    patch({ theme, motion, dark, reduced, palette })
  }
  function save(changes: Prefs) {
    try {
      localStorage.setItem(key, JSON.stringify({ ...read(), ...changes }))
      return true
    } catch {
      toast('保存失败，已保留原设置')
      return false
    }
  }
  function choose(theme: string, motion: string) {
    if (save({ theme, motion })) appearance(theme, motion)
  }
  function toggleTheme() {
    choose(get().dark ? 'light' : 'dark', get().motion)
  }
  function load(workspace = defaults) {
    const item =
      layouts.find((row) => row.id === workspace.layout || row.legacy === workspace.layout) ?? layouts[0]
    patch({
      workspace: {
        name: typeof workspace.name === 'string' ? workspace.name : defaults.name,
        restore: workspace.restore !== false,
        layout: item.id,
      },
      layoutText: item.label,
      invalid: false,
    })
  }
  function mount(page: 'chat' | 'settings') {
    const prefs = read()
    const theme = document.documentElement.dataset.previewTheme || prefs.theme
    appearance(
      theme === 'light' || theme === 'dark' ? theme : 'system',
      prefs.motion === 'reduce' ? 'reduce' : 'system',
    )
    load(prefs.workspace)
    const abort = new AbortController()
    const options = { signal: abort.signal }
    const narrow = matchMedia(page === 'chat' ? '(max-width:720px)' : '(max-width:790px)')
    const resize = () => patch({ mobile: narrow.matches, rail: !narrow.matches })
    narrow.addEventListener('change', resize, options)
    resize()
    for (const name of ['prefers-color-scheme:dark', 'prefers-reduced-motion:reduce']) {
      matchMedia('(' + name + ')').addEventListener('change', () => appearance(), options)
    }
    const navigate = () => patch({ page: location.hash.slice(1) || 'workspace' })
    navigate()
    window.addEventListener('hashchange', navigate, options)
    window.addEventListener(
      'keydown',
      (e) => {
        if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k' && !e.isComposing) {
          e.preventDefault()
          if (get().reset || get().menu || get().catalog) return
          patch({ query: '', selected: -1, search: page === 'chat', command: page === 'settings' })
        }
        if (
          e.key === 'Escape' &&
          !e.defaultPrevented &&
          get().mobile &&
          get().rail &&
          !get().search &&
          !get().catalog &&
          !(e.target instanceof Element && e.target.closest('[role=menu],[role=dialog]'))
        ) {
          patch({ rail: false })
          focusLater('rail-toggle')
        }
      },
      options,
    )
    return () => {
      abort.abort()
      clearTimeout(replyTimer)
      clearTimeout(toastTimer)
      clearTimeout(requestTimer)
    }
  }
  function stop() {
    clearTimeout(replyTimer)
    if (get().pending) patch({ pending: false, notice: { state: 'stop', text: '已停止回复' } })
  }
  function open(thread: Thread | null = null, project = get().project) {
    stop()
    patch({
      project,
      active: thread,
      catalog: null,
      notice: null,
      search: false,
      draft: '',
      files: [],
      rail: !get().mobile && get().rail,
    })
    focusLater('prompt')
  }
  function pin(id: number) {
    const { pinned } = get()
    const removing = pinned.includes(id)
    patch({ pinned: removing ? pinned.filter((n) => n !== id) : [id, ...pinned] })
    const shown = threadRows(get(), false).some((t) => t.id === id)
    if (removing && shown) patch({ historyOpen: true })
    const focus = removing && !shown ? 'recent-filter' : 'thread-' + id
    requestAnimationFrame(() => document.getElementById(focus)?.focus())
    toast(!removing ? '已置顶' : shown ? '已取消置顶' : '已取消置顶，可在资料库中找到')
  }
  function createDraft(draft: string) {
    open()
    patch({ draft, creating: false })
  }
  function submit() {
    const { mode, draft, active, pending, files, threads } = get()
    if (pending) {
      stop()
      return
    }
    const text = [draft.trim(), ...files].filter(Boolean).join('\n')
    if (!text) return
    const thread: Thread = {
      id: active?.id ?? nextId++,
      updated: Date.now(),
      title: active?.title || text.slice(0, 34),
      messages: [...(active?.messages ?? []), { role: 'user', text }],
    }
    patch({
      active: thread,
      threads: [thread, ...threads.filter((t) => t !== active)],
      draft: '',
      files: [],
      pending: true,
      notice: { state: 'loading', text: '正在整理…' },
    })
    replyTimer = setTimeout(
      () => {
        const updated = {
          ...thread,
          messages: [...thread.messages, { role: 'assistant', text: mode.response }],
        }
        patch({
          active: updated,
          threads: get().threads.map((t) => (t === thread ? updated : t)),
          pending: false,
          notice: { state: 'check', text: '回复已完成' },
        })
      },
      get().reduced ? 210 : 950,
    )
  }
  function selectMode(id: string) {
    const mode = modes.find((item) => item.id === id)
    if (mode)
      patch({
        mode,
        notice: get().pending
          ? get().notice
          : { state: 'changed', text: '已切换回复方式：' + mode.title },
      })
  }
  function results() {
    const q = get().query.trim().toLocaleLowerCase()
    return get().threads.flatMap((thread) => {
      const match = thread.messages.find((m) => m.text.toLocaleLowerCase().includes(q))
      if (!match && !thread.title.toLocaleLowerCase().includes(q)) return []
      const text = match?.text || thread.messages.at(-1)?.text || ''
      const start = Math.max(0, text.toLocaleLowerCase().indexOf(q) - 9)
      return [{ thread, preview: (start ? '…' : '') + text.slice(start, start + 96) }]
    })
  }
  function matches() {
    return sections.filter(([, label]) => label.includes(get().query.trim()))
  }
  function navigateResults(e: KeyboardEvent, search = false) {
    if (e.isComposing) return
    const n = search ? results().length : matches().length
    if (!n) return
    const i = get().selected
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault()
      const selected = e.key === 'ArrowDown' ? (i + 1) % n : i < 1 ? n - 1 : i - 1
      patch({ selected })
      document.getElementById('result-' + selected)?.scrollIntoView({ block: 'nearest' })
    } else if (e.key === 'Enter') {
      e.preventDefault()
      if (search) open(results()[Math.max(0, i)].thread)
      else {
        location.hash = matches()[Math.max(0, i)][0]
        patch({ command: false })
      }
    }
  }
  function edit(changes: Partial<typeof defaults>) {
    patch({ workspace: { ...get().workspace, ...changes }, saved: null })
  }
  function setLayout(label: string) {
    const choice = layouts.find((item) => item.label === label)
    patch({ layoutText: label, invalid: false, saved: null })
    if (choice) edit({ layout: choice.id })
  }
  function saveWorkspace() {
    const { layoutText, workspace } = get()
    const valid = layouts.find((entry) => entry.label === layoutText.trim())
    if (!valid) {
      patch({ invalid: true })
      focusLater('layout')
      return
    }
    if (!workspace.name.trim()) {
      focusLater('workspace-name')
      toast('请填写工作区名称')
      return
    }
    const next = { ...workspace, name: workspace.name.trim(), layout: valid.id }
    const ok = save({ workspace: next })
    load(ok ? next : read().workspace)
    patch({
      saved: ok
        ? { state: 'check', text: '已保存到此浏览器' }
        : { state: 'error', text: '保存失败，已恢复原设置' },
    })
  }
  function resetWorkspace() {
    if (!save({ workspace: defaults })) return
    load()
    patch({ reset: false, saved: null })
    toast('工作区设置已重置')
  }
  function simulate(fail: boolean) {
    clearTimeout(requestTimer)
    patch({ request: { state: 'loading', text: '正在加载工作区…' } })
    requestTimer = setTimeout(
      () =>
        patch({
          request: fail
            ? { state: 'error', text: '工作区加载失败，请重新发起请求。' }
            : { state: 'check', text: '工作区已加载。' },
        }),
      1050,
    )
  }
  async function copy(value: string) {
    try {
      await navigator.clipboard.writeText(value)
      toast('已复制 ' + value)
    } catch {
      toast('请选中并复制 ' + value)
    }
  }
  function attach(files: FileList | null) {
    patch({ files: [...new Set([...get().files, ...Array.from(files || [], (f) => f.name)])] })
  }
  return {
    get,
    patch,
    subscribe,
    mount,
    open,
    createDraft,
    pin,
    attach,
    submit,
    selectMode,
    results,
    matches,
    navigateResults,
    choose,
    toggleTheme,
    saveWorkspace,
    resetWorkspace,
    edit,
    setLayout,
    simulate,
    copy,
    toast,
  }
}
export function focusLater(id: string) {
  requestAnimationFrame(() => document.getElementById(id)?.focus({ preventScroll: true }))
}
export function isInvalid(url: string) {
  return Boolean(url && !/^https:\/\/[^\s/]+/i.test(url))
}
export function entrance(reduced: boolean) {
  return reduced ? (false as const) : { opacity: 0, y: 5 }
}
export const spring = { type: 'spring' as const, stiffness: 430, damping: 34, mass: 0.82 }
export const instant = { duration: 0 }
export const iconClass =
  'size-8 shrink-0 rounded-lg p-0 text-muted-foreground hover:text-foreground pointer-coarse:size-11'
export const navClass =
  'h-8 w-full min-w-0 justify-start gap-2.5 rounded-lg px-2.5 hover:bg-accent! dark:hover:bg-accent! text-[14px] font-normal pointer-coarse:min-h-11'
export const actionClass = 'h-8 rounded-lg font-medium pointer-coarse:min-h-11'
export const headingClass = 'text-[1.08rem] font-semibold tracking-tight'
export const serif = 'font-[family-name:var(--yi-font-heading)]'

export type Desk = ReturnType<typeof createDesk>
export type Snapshot = ReturnType<Desk['get']>
export type View = { desk: Desk; s: Snapshot }
export const menuClass =
  'w-[min(18rem,calc(100vw-2rem))] rounded-2xl bg-popover p-1.5 shadow-[var(--yi-shadow-float)]'
export const dialogClass =
  'max-h-[min(80dvh,600px)] gap-0 overflow-auto rounded-[var(--yi-radius-dialog)] bg-popover p-0 shadow-[var(--yi-shadow-float)] sm:max-w-lg motion-reduce:duration-0'
export const control =
  'h-9 rounded-[10px] border-border bg-card px-3 text-sm shadow-none hover:border-input/60 focus-visible:outline-solid! focus-visible:outline-2! focus-visible:outline-ring! focus-visible:ring-0 dark:bg-card'
export const searchInput =
  'min-w-0 flex-1 border-0 bg-transparent text-base! shadow-none focus-visible:ring-0 dark:bg-transparent'
export const surface = 'rounded-[16px] border border-border bg-card p-4 sm:p-5'
export function waitForSearch(open: boolean) {
  if (open) focusLater('history-query')
}
// 通过端点和中心笔宽绘制不规则放射线，避免依赖字体和远程图片。
export const rays = [
  [0, 17],
  [21, 13],
  [44, 16],
  [69, 18],
  [98, 15],
  [122, 17],
  [153, 16],
  [176, 18],
  [197, 14],
  [226, 17],
  [252, 15],
  [283, 18],
  [310, 16],
  [337, 17],
]
export const promptLabels = ['梳理工作', '阅读笔记', '规划项目']

export const drafts = [
  ['文档', '把以下材料整理成一篇结构清晰的文档。先列出需要补充的内容。'],
  ['演示稿', '起草一份演示稿大纲，列出每页核心观点、图表建议与讲者备注。'],
  ['网页', '设计一个适合手机与桌面浏览的网页。先和我确认使用人群与核心操作。'],
]

export function threadRows(s: Snapshot, pinned: boolean) {
  if (pinned) return s.pinned.flatMap((id) => s.threads.filter((t) => t.id === id))
  const windowHours = s.period === 'all' ? Infinity : s.period === 'week' ? 168 : 24
  return s.threads.filter(
    (t) => !s.pinned.includes(t.id) && Date.now() - t.updated < windowHours * 3600000,
  )
}
export const railAction =
  iconClass +
  ' invisible group-hover/row:visible group-focus-within/row:visible aria-expanded:visible pointer-coarse:visible aria-expanded:bg-accent'
export const railHeading =
  'group flex h-8 min-w-0 flex-1 items-center gap-1 rounded-md px-2.5 text-xs font-medium text-muted-foreground hover:bg-accent pointer-coarse:h-11'
export const railItem = navClass + ' h-auto min-h-10 py-2'
