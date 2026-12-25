// 页面只管理视图和焦点。两端共享草稿、会话历史、可取消的本地示例回复。
export const modes = {
  chat: {
    name: '对话',
    title: '今天想聊什么？',
    tasks: ['梳理一个复杂问题', '整理一段访谈笔记', '为明天列出三个要点'],
    reply: [
      '先确定你希望这次得到什么。',
      '把现状、约束和待确认的问题分别写下。',
      '从信息最明确的一项开始，记录一个可验证的下一步。',
    ],
  },
  work: {
    name: '工作',
    title: '今天要完成什么？',
    tasks: ['整理一次产品调研', '生成交付检查清单', '规划本周的工作'],
    reply: [
      '我会先整理目标和已有材料。',
      '然后列出可并行处理的任务与需要确认的决策。',
      '最后用交付标准检查结果，并列出仍待解决的问题。',
    ],
  },
  code: {
    name: '代码',
    title: '要改哪段代码？',
    tasks: ['定位一个样式回归', '整理模块边界', '拟定测试用例'],
    reply: [
      '先复现问题并定位正常入口。',
      '在相关的实现处做一个可验证的小改动。',
      '用回归场景与原有测试核对行为，再总结影响范围。',
    ],
  },
}
export type Mode = keyof typeof modes
export const modeIds = Object.keys(modes) as Mode[]
export const projects = [
  {
    name: '产品调研',
    context: '结合「产品调研」中的用户访谈，先区分使用场景、反馈频次和待验证的假设。',
  },
  { name: '开发计划', context: '结合「开发计划」中的迭代安排，先核对依赖、负责人和验收节点。' },
]
export const sortOrders = ['最近更新', '最早更新', '按标题排序']
export const checklist = ['核对材料与目标', '安排执行顺序', '检查交付结果']
export const snippet = 'if (items.length === 0) {\n  renderEmptyState();\n}'
export const reviews = [
  {
    value: 'diagnose',
    label: '定位问题',
    group: '分析',
    reply: ['先检查网络请求是否结束。', '如果加载中的 items 也初始化为 []，界面会短暂闪出空状态。'],
  },
  {
    value: 'inspect',
    label: '解释逻辑',
    group: '分析',
    reply: ['这段示例只判断数组长度。', '数组为空时调用 renderEmptyState()，有数据时跳过。'],
  },
  {
    value: 'patch',
    label: '建议改动',
    group: '实现',
    reply: [
      '示例改动，先处理加载和失败，再判断空列表。',
      'if (loading) return renderLoading();\nif (error) return renderError();\nif (!items.length) return renderEmptyState();',
    ],
  },
  {
    value: 'test',
    label: '测试清单',
    group: '实现',
    reply: [
      '加载中只显示加载提示。',
      '成功时空数组显示空状态，有数据时显示列表。',
      '请求失败时显示重试按钮，保留筛选条件。',
    ],
  },
]
export type Feedback = { kind: 'loading' | 'success' | 'stopped' | 'error' | 'idle'; text: string }
export const idle: Feedback = { kind: 'idle', text: '' }
export type Draft = { text: string; files: string[] }
export const blank = (): Draft => ({ text: '', files: [] })
export type Message = { role: 'user' | 'assistant'; text: string }
export type Session = {
  project?: string
  id: string
  pinned?: boolean
  mode: Mode
  title: string
  updated: number
  plan: boolean[]
  messages: Message[]
}
export type Workspace = {
  project?: string
  mode: Mode
  session?: Session
  history: Session[]
  model: string
  feedback: Feedback
  busy: boolean
  draft: Draft
  review: string
  plan: boolean[]
  temporary: boolean
}
const historyKey = 'yi-ui-zhi-yu-history'
export function readLocal(key: string) {
  try {
    return JSON.parse(localStorage.getItem(key) ?? 'null')
  } catch {
    return null
  }
}
export function saveLocal(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
    return true
  } catch {
    return false
  }
}
export const clearHistory = () => saveLocal(historyKey, [])
const emptyPlan = () => checklist.map(() => false)
function history(): Session[] {
  const raw = readLocal(historyKey)
  if (!Array.isArray(raw)) return []
  return raw
    .filter(
      (x) =>
        x &&
        typeof x.id === 'string' &&
        modeIds.includes(x.mode) &&
        typeof x.title === 'string' &&
        Array.isArray(x.messages) &&
        x.messages.every(
          (message: Message) =>
            ['assistant', 'user'].includes(message?.role) && typeof message?.text === 'string',
        ),
    )
    .map((x) => ({
      ...x,
      project: x.mode === 'code' ? undefined : projects.find((p) => p.name === x.project)?.name,
      plan: checklist.map((_, i) => x.plan?.[i] === true),
    }))
}
export function matches(items: Session[], search: string) {
  const term = search.trim().toLocaleLowerCase()
  return items.flatMap((item) => {
    const found = item.messages.find((m) => m.text.toLocaleLowerCase().includes(term))
    if (!found && !item.title.toLocaleLowerCase().includes(term)) return []
    const text = (found ?? item.messages.at(-1))?.text ?? ''
    const start = Math.max(0, text.toLocaleLowerCase().indexOf(term) - 8)
    return [{ item, excerpt: (start ? '…' : '') + text.slice(start, start + 90) }]
  })
}
export function createWorkspace(ephemeral = false) {
  let state: Workspace = {
    mode: 'chat',
    history: ephemeral ? [] : history(),
    model: 'auto',
    draft: blank(),
    feedback: idle,
    busy: false,
    review: 'diagnose',
    plan: emptyPlan(),
    temporary: ephemeral,
  }
  const listeners = new Set<() => void>()
  const drafts = new Map<string, Pick<Workspace, 'draft' | 'plan'>>()
  let beforeTemporary: Pick<Workspace, 'mode' | 'session' | 'project'> | undefined
  const draftKey = ({ session, project, mode }: Pick<Workspace, 'session' | 'project' | 'mode'>) =>
    session?.id ?? [project ?? '', mode].join('/')
  const key = () => draftKey(state)
  let timer: ReturnType<typeof setTimeout> | undefined
  function patch(next: Partial<Workspace>) {
    state = { ...state, ...next }
    listeners.forEach((listener) => listener())
  }
  function notify(feedback: Feedback) {
    patch({ feedback })
  }
  function persist() {
    if (!state.temporary && !saveLocal(historyKey, state.history))
      notify({ kind: 'error', text: '历史保存失败，内容仅在本页可见。' })
  }
  function update(session: Session, changes: Partial<Workspace> = {}) {
    const history = state.temporary
      ? state.history
      : [session, ...state.history.filter((item) => item.id !== session.id)].slice(0, 100)
    patch({ session, history, ...changes })
  }
  function stop() {
    if (timer === undefined || !state.session) return
    clearTimeout(timer)
    timer = undefined
    const { messages } = state.session
    const last = messages.at(-1)
    const cut = last?.role === 'assistant' ? messages.slice(0, -1) : messages
    const text = (last?.role === 'assistant' ? last.text + '\n' : '') + '已停止回复。'
    update(
      { ...state.session, messages: [...cut, { role: 'assistant', text }] },
      { busy: false, feedback: { kind: 'stopped', text: '已停止回复' } },
    )
    persist()
  }
  function open(
    mode: Mode,
    options: {
      session?: Session
      project?: string
      reset?: boolean
      temporary?: boolean
    } = {},
  ) {
    const { reset, temporary = ephemeral } = options
    let { session } = options
    const project = mode === 'code' || temporary ? undefined : (session?.project ?? options.project)
    stop()
    if (session && state.session?.id === session.id) session = state.session
    if (!state.temporary) drafts.set(key(), { draft: state.draft, plan: state.plan })
    const id = draftKey({ session, project, mode })
    if (reset) drafts.delete(id)
    const saved = temporary ? undefined : drafts.get(id)
    patch({
      mode,
      project,
      session,
      draft: saved?.draft ?? blank(),
      plan: session?.plan ?? saved?.plan ?? emptyPlan(),
      feedback: idle,
      temporary,
    })
  }
  function send() {
    if (timer !== undefined) {
      stop()
      return
    }
    const { draft, mode, plan, review } = state
    const prompt = draft.text.trim(),
      files = draft.files
    if (!prompt && !files.length) return
    const text = [prompt, files.length ? '附件：' + files.join('、') : ''].filter(Boolean).join('\n')
    const previous = state.session
    const session: Session = {
      pinned: previous?.pinned,
      project: state.project,
      id: previous?.id ?? crypto.randomUUID(),
      mode,
      title: previous?.title ?? (prompt || files[0]).replace(/\s+/g, ' ').slice(0, 46),
      plan,
      updated: Date.now(),
      messages: [...(previous?.messages ?? []), { role: 'user', text }],
    }
    if (!state.temporary) drafts.delete(key())
    update(session, {
      busy: true,
      draft: blank(),
      feedback: { kind: 'loading', text: '正在生成本地示例回复' },
    })
    persist()
    const body =
      mode === 'code'
        ? (reviews.find((x) => x.value === review)?.reply ?? modes.code.reply)
        : modes[mode].reply
    const response =
      state.model === 'instant'
        ? body.slice(0, 1)
        : state.model === 'think'
          ? [...body, '完成后再逐项检查结果，记录尚未验证的假设。']
          : body
    const context = projects.find((p) => p.name === state.project)?.context
    const parts = [
      ...(files.length ? ['已记录所选附件的名称。'] : []),
      ...(context ? [context] : []),
      ...response,
    ]
    const reduced =
      document.documentElement.dataset.motion === 'reduce' ||
      matchMedia('(prefers-reduced-motion: reduce)').matches
    let count = 0
    function step() {
      count = reduced ? parts.length : count + 1
      const done = count === parts.length
      if (done) timer = undefined
      const reply: Message = { role: 'assistant', text: parts.slice(0, count).join('\n') }
      update(
        {
          ...session,
          pinned: state.session?.pinned,
          plan: state.plan,
          messages: [...session.messages, reply],
        },
        done ? { busy: false, feedback: { kind: 'success', text: '回复已完成' } } : {},
      )
      if (done) persist()
      else timer = setTimeout(step, 420)
    }
    timer = setTimeout(step, reduced ? 70 : 480)
  }
  return {
    snapshot: () => state,
    subscribe(listener: () => void) {
      listeners.add(listener)
      return () => {
        listeners.delete(listener)
      }
    },
    dispose() {
      clearTimeout(timer)
      timer = undefined
      listeners.clear()
    },
    edit(draft: Draft) {
      patch({ draft })
    },
    model(model: string) {
      patch({ model })
    },
    pin(id: string) {
      const next = state.history.map((s) => (s.id === id ? { ...s, pinned: !s.pinned } : s))
      patch({
        history: next,
        session: state.session?.id === id ? next.find((s) => s.id === id) : state.session,
      })
      persist()
    },
    review(review: string) {
      patch({ review })
    },
    check(i: number, checked: boolean) {
      const plan = state.plan.map((old, index) => (index === i ? checked : old))
      if (state.session) {
        update({ ...state.session, plan }, { plan })
        persist()
      } else patch({ plan })
    },
    change(mode: Mode) {
      if (mode !== state.mode) open(mode, { project: state.project })
    },
    project(name?: string) {
      open('chat', { project: name })
    },
    restore(session: Session) {
      open(session.mode, { session })
    },
    fresh() {
      open(state.mode, { reset: true, project: state.project })
    },
    toggleTemporary() {
      if (state.temporary) {
        open(beforeTemporary?.mode ?? 'chat', beforeTemporary)
        beforeTemporary = undefined
      } else {
        stop()
        beforeTemporary = { mode: state.mode, session: state.session, project: state.project }
        open('chat', { temporary: true })
      }
    },
    send,
    notify,
  }
}
export type Conversation = ReturnType<typeof createWorkspace>

export const recent = (state: Workspace, order = sortOrders[0]) =>
  state.history
    .filter(
      (session) =>
        (session.mode === 'code') === (state.mode === 'code') &&
        (!state.project || session.project === state.project),
    )
    .sort((a, b) => {
      const pin = Number(!!b.pinned) - Number(!!a.pinned)
      if (pin) return pin
      if (order === '按标题排序') return a.title.localeCompare(b.title, 'zh-CN', { numeric: true })
      return order === '最早更新' ? a.updated - b.updated : b.updated - a.updated
    })
export async function copy(text: string, actions: Conversation) {
  try {
    await navigator.clipboard.writeText(text)
    actions.notify({ kind: 'success', text: '回复已复制' })
    return true
  } catch {
    actions.notify({ kind: 'error', text: '复制不可用，可选中文本后手动复制。' })
    return false
  }
}
