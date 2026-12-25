import { motion } from 'motion/react'
import {
  FolderClosed,
  Search,
  Plus,
  PanelLeft,
  Moon,
  Sun,
  Settings2,
  ChevronDown,
  ArrowUpRight,
  Shapes,
  FileText,
  Presentation,
  PanelsTopLeft,
} from 'lucide-react'
import { Button, buttonVariants } from '@/components/ui/button'
import { Collapsible, CollapsibleTrigger, CollapsibleContent } from '@/components/ui/collapsible'
import { Separator } from '@/components/ui/separator'
import { drafts, spring, instant, iconClass, projects, navClass, serif, type View } from '../../desk'
import ThreadList from '../thread-list/index'
import Catalog from '../catalog/index'
const draftIcons = [FileText, Presentation, PanelsTopLeft]
export default function Rail({ desk, s }: View) {
  return (
    <motion.aside
      initial={false}
      animate={{ width: s.rail ? 258 : 0, opacity: s.rail ? 1 : 0 }}
      transition={s.reduced ? instant : spring}
      className={
        'rail h-full shrink-0 overflow-hidden bg-[var(--yi-rail)] ' +
        (s.mobile ? 'fixed inset-y-0 left-0 z-30 shadow-lg' : '')
      }
      aria-label="工作区导航"
      aria-hidden={!s.rail}
      inert={!s.rail}
    >
      <div className="flex h-full w-[258px] flex-col border-r border-border px-2.5 pb-2">
        <div className="flex h-[54px] shrink-0 items-center justify-between px-2">
          <span className={serif + ' text-[22px] font-semibold tracking-tight'}>Claude</span>
          <Button
            variant="ghost"
            className={iconClass}
            aria-label="侧栏"
            aria-expanded={s.rail}
            data-tip="收起侧栏"
            onClick={() => desk.patch({ rail: false })}
          >
            <PanelLeft aria-hidden />
          </Button>
        </div>
        <Button variant="ghost" className={navClass} data-tip="新建会话" onClick={() => desk.open()}>
          <span className="grid size-[18px] place-items-center rounded-full bg-primary text-primary-foreground">
            <Plus aria-hidden className="size-3.5" />
          </span>
          新建会话
        </Button>
        <div className="min-h-0 flex-1 overflow-y-auto pt-4">
          <Collapsible
            open={s.creating}
            onOpenChange={(creating) => desk.patch({ creating })}
            className="mb-3"
          >
            <CollapsibleTrigger
              render={<Button variant="ghost" className={navClass + ' group'} />}
              data-tip={s.creating ? '收起创建选项' : '创建文档、演示稿或网页'}
            >
              <Shapes aria-hidden />
              创建
              <ChevronDown
                aria-hidden
                className="ml-auto size-3.5 transition-transform group-aria-expanded:rotate-180"
              />
            </CollapsibleTrigger>
            <CollapsibleContent className="pl-4">
              {drafts.map(([label, draft], i) => {
                const Icon = draftIcons[i]
                return (
                  <Button
                    key={label}
                    variant="ghost"
                    className={navClass}
                    data-tip={'起草' + label + '任务'}
                    onClick={() => desk.createDraft(draft)}
                  >
                    <Icon aria-hidden />
                    {label}
                  </Button>
                )
              })}
            </CollapsibleContent>
          </Collapsible>
          <ThreadList desk={desk} s={s} pinned />
          <ThreadList desk={desk} s={s} />
          <Collapsible open={s.projectOpen} onOpenChange={(projectOpen) => desk.patch({ projectOpen })}>
            <CollapsibleTrigger
              className="group flex h-8 w-full items-center gap-1 rounded-md px-2.5 text-xs font-medium text-muted-foreground hover:bg-accent pointer-coarse:h-11"
              data-tip={s.projectOpen ? '收起项目' : '展开项目'}
            >
              项目
              <ChevronDown
                aria-hidden
                className="size-3 transition-transform group-aria-[expanded=false]:-rotate-90"
              />
            </CollapsibleTrigger>
            <CollapsibleContent>
              {projects.map((name) => {
                const current = !s.active && s.project === name
                return (
                  <Button
                    key={name}
                    className={
                      navClass +
                      ' item relative ' +
                      (current ? 'current bg-[var(--yi-accent-soft)]' : '')
                    }
                    aria-pressed={current}
                    data-topic={name}
                    data-tip={'打开项目：' + name}
                    variant="ghost"
                    onClick={() => desk.open(null, name)}
                  >
                    <FolderClosed aria-hidden />
                    {name}
                  </Button>
                )
              })}
            </CollapsibleContent>
          </Collapsible>
          <Catalog s={s} desk={desk} />
        </div>
        <Button
          variant="ghost"
          className={navClass}
          data-tip="搜索会话（Ctrl 或 ⌘ + K）"
          onClick={() => desk.patch({ search: true, query: '', selected: -1 })}
        >
          <Search aria-hidden />
          搜索会话
          <kbd aria-hidden className="ml-auto text-xs text-muted-foreground">
            ⌘ K
          </kbd>
        </Button>
        <a
          href="../components/"
          className={buttonVariants({ variant: 'ghost', className: navClass })}
          data-tip="打开组件预览"
        >
          <Settings2 aria-hidden />
          组件预览
          <ArrowUpRight className="ml-auto size-3.5" aria-hidden />
        </a>
        <Separator className="my-2" />
        <div className="flex items-center gap-2 px-2 pb-1 text-sm">
          <span className="grid size-8 place-items-center rounded-full bg-foreground text-xs font-semibold text-background">
            J
          </span>
          <div className="grid flex-1">
            <b className="font-medium">Junyi</b>
            <small className="text-muted-foreground">本地演示</small>
          </div>
          <Button
            id="theme"
            variant="ghost"
            aria-label="深色主题"
            data-tip={s.dark ? '切换浅色主题' : '切换深色主题'}
            aria-pressed={s.dark}
            className={iconClass}
            onClick={desk.toggleTheme}
          >
            {s.dark ? <Sun aria-hidden /> : <Moon aria-hidden />}
          </Button>
        </div>
      </div>
    </motion.aside>
  )
}
