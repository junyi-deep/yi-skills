export const chapters = {
  home: [
    ['可以从哪里开始？', '打开工作区，选择一个示例任务，或写下自己的材料与目标。'],
    ['怎样从批注整理出待办？', '先指出要保留的部分，再写下具体修改、负责人和交付时间。'],
  ],
  guide: [
    ['选择项目和示例任务', '项目入口在左侧导航中。选择示例后可以继续编辑输入内容。'],
    ['搜索最近会话', '打开会话搜索，输入标题或消息关键字。也可使用 Ctrl 或 Cmd 加 K。'],
    ['选择回复方式', '发送前，在输入区切换均衡、简洁或深入。'],
  ],
}
export const serif = 'font-[family-name:var(--yi-font-heading)]'
export const desk = '../../../tool-app/pages/workspace/'
export const navigation = [
  ['home', '拾页'],
  ['guide', '使用指南'],
]
export const title =
  'font-[family-name:var(--yi-font-heading)] text-[clamp(2.5rem,5.8vw,5rem)] leading-[1.15] font-medium tracking-[-.04em]'
export const enter = (reduced: boolean | null) => (reduced ? (false as const) : { opacity: 0, y: 8 })
export function watchAppearance(notify: (value: boolean) => void) {
  const root = document.documentElement
  const dark = matchMedia('(prefers-color-scheme: dark)')
  const reduce = matchMedia('(prefers-reduced-motion: reduce)')
  function sync() {
    let prefs: { theme?: string; motion?: string } = {}
    try {
      prefs = JSON.parse(localStorage.getItem('yi-ui-playground') || '{}') || {}
    } catch {}
    const theme = root.dataset.previewTheme || prefs.theme
    root.dataset.theme = theme === 'dark' || (theme !== 'light' && dark.matches) ? 'dark' : 'light'
    root.dataset.motion = prefs.motion === 'reduce' ? 'reduce' : 'system'
    notify(reduce.matches || prefs.motion === 'reduce')
  }
  sync()
  dark.addEventListener('change', sync)
  reduce.addEventListener('change', sync)
  return () => {
    dark.removeEventListener('change', sync)
    reduce.removeEventListener('change', sync)
  }
}
