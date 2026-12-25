export const apps = [
  { id: 'claude', label: 'Claude Code', short: 'Claude' },
  { id: 'codex', label: 'Codex', short: 'Codex' },
  { id: 'dsh', label: 'DeepSeek Harness', short: 'DSH' },
] as const

export type AppId = (typeof apps)[number]['id']
export const modes = [
  { id: 'direct', label: '直连', hint: '只使用当前供应商' },
  { id: 'route', label: '路由', hint: '主供应商不可用时切换到可用的备用线路' },
  { id: 'stack', label: '聚合', hint: '主供应商处理对话，其他可用供应商分担子任务' },
] as const
export type Mode = (typeof modes)[number]['id']

export const tones = {
  direct: {
    text: 'text-[color:var(--yi-direct)]',
    active: 'border-[color:var(--yi-direct)] bg-[var(--yi-direct-soft)]',
    pill: 'bg-[var(--yi-direct-soft)] text-[color:var(--yi-direct)]',
  },
  route: {
    text: 'text-[color:var(--yi-route)]',
    active: 'border-[color:var(--yi-route)] bg-[var(--yi-route-soft)]',
    pill: 'bg-[var(--yi-route-soft)] text-[color:var(--yi-route)]',
  },
  stack: {
    text: 'text-[color:var(--yi-stack)]',
    active: 'border-[color:var(--yi-stack)] bg-[var(--yi-stack-soft)]',
    pill: 'bg-[var(--yi-stack-soft)] text-[color:var(--yi-stack)]',
  },
}

export type Provider = {
  id: string
  label: string
  model: string
  kind: 'official' | 'team' | 'local' | 'backup'
  used: number
  elapsed: number
  latency: number | null
  checking: boolean
}

export function initialProviders(app: AppId): Provider[] {
  const model = { claude: 'Claude Sonnet', codex: 'GPT Codex', dsh: 'DeepSeek' }[app]
  const offset = apps.findIndex((item) => item.id === app) * 6
  return [
    {
      id: 'official',
      kind: 'official',
      label: model + ' · 官方',
      model: '个人订阅',
      used: 36 + offset,
      elapsed: 52,
      latency: 128 - offset,
      checking: false,
    },
    {
      id: 'team',
      kind: 'team',
      label: '研发团队',
      model: '共享网关',
      used: 68 - offset,
      elapsed: 52,
      latency: 82 + offset,
      checking: false,
    },
    {
      id: 'local',
      kind: 'local',
      label: '本地工作区',
      model: '独立部署',
      used: 15 + offset,
      elapsed: 52,
      latency: 12 + offset,
      checking: false,
    },
    {
      id: 'backup',
      kind: 'backup',
      label: '备用线路',
      model: '按量使用',
      used: 8,
      elapsed: 52,
      latency: null,
      checking: false,
    },
  ]
}

export function makeApp(app: AppId) {
  return { selected: 'official', mode: 'direct' as Mode, rows: initialProviders(app) }
}

export type Workspace = ReturnType<typeof makeApp>

export function visibleRows(desk: Workspace, query: string, sorted: boolean) {
  const term = query.trim().toLowerCase()
  const rows = desk.rows.filter((row) => (row.label + ' ' + row.model).toLowerCase().includes(term))
  return sorted ? rows.sort((a, b) => (a.latency ?? Infinity) - (b.latency ?? Infinity)) : rows
}

export function createState() {
  return { claude: makeApp('claude'), codex: makeApp('codex'), dsh: makeApp('dsh') }
}

export function addProvider(desk: Workspace, label: string): Workspace {
  const row: Provider = {
    id: 'custom-' + desk.rows.length,
    label,
    model: '自定义配置',
    kind: 'team',
    latency: 104,
    checking: false,
    used: 0,
    elapsed: 52,
  }
  return { ...desk, rows: [...desk.rows, row] }
}

export function validationError(desk: Workspace, name: string) {
  if (!name.trim()) return '请输入供应商名称'
  if (desk.rows.some((item) => item.label.toLowerCase() === name.trim().toLowerCase()))
    return '名称已存在，请换一个名称'
  return ''
}

export function checkProvider(desk: Workspace, id: string, checking: boolean): Workspace {
  return {
    ...desk,
    rows: desk.rows.map((row) =>
      row.id === id ? { ...row, checking, latency: checking ? row.latency : (row.latency ?? 156) } : row,
    ),
  }
}

export function describeMode(desk: Workspace) {
  const current = desk.rows.find((item) => item.id === desk.selected)!
  const rest = desk.rows.filter((item) => item.id !== desk.selected && item.latency !== null)
  if (desk.mode === 'direct') return '请求直达「' + current.label + '」'
  if (desk.mode === 'route') return '「' + current.label + '」不可用时，优先切到「' + rest[0].label + '」'
  return '「' + current.label + '」负责对话，另有 ' + rest.length + ' 个供应商分担子任务'
}

export function statusHint(row: Provider) {
  if (row.checking) return '正在检测' + row.label + '的连接'
  if (row.latency === null) return '重试' + row.label + '的连接'
  return '重新检测' + row.label + '的连接，当前耗时 ' + row.latency + ' 毫秒'
}

export function quotaHint(used: number, elapsed: number) {
  const diff = used - elapsed
  return (
    '本周已用 ' +
    used +
    '%，周期已过 ' +
    elapsed +
    '%。' +
    (diff === 0
      ? '用量与时间进度持平。'
      : '用量' + (diff > 0 ? '超出' : '低于') + '时间进度 ' + Math.abs(diff) + ' 个百分点。')
  )
}
