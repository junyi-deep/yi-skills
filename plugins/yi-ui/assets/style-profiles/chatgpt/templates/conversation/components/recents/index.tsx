'use client'
import { useState } from 'react'
import { motion } from 'motion/react'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu'
import {
  SquarePen,
  Search,
  Maximize2,
  Settings2,
  ListFilter,
  Folder,
  FolderOpen,
  ChevronDown,
  Pin,
  PinOff,
  BriefcaseBusiness,
  SquareTerminal,
  MessageSquare,
} from 'lucide-react'
import { curve, iconButton, itemClass, railItem, menuPanel } from '../../appearance'
import {
  projects,
  sortOrders,
  recent,
  type Conversation,
  type Workspace,
  type Session,
} from '../../workspace'
type Props = {
  state: Workspace
  actions: Conversation
  reduce: boolean
  project: (name: string) => void
  find: () => void
  pick: (s?: Session) => void
}
export default function Recents({ state, actions, reduce, find, pick, project }: Props) {
  const [filter, filterBy] = useState('全部')
  const [order, sortBy] = useState(sortOrders[0])
  const [expanded, toggleProjects] = useState(true)
  const items = recent(state, order).filter(
    (s) =>
      filter === '全部' ||
      (filter === '已固定' ? s.pinned : s.mode === (filter === '工作' ? 'work' : 'chat')),
  )
  const filters = state.mode === 'code' ? ['全部', '已固定'] : ['全部', '已固定', '对话', '工作']
  return (
    <div className="flex h-full min-h-0 w-[248px] flex-col px-2 pb-2">
      <nav aria-label="常用操作" className="space-y-px">
        <Button variant="ghost" className={railItem} data-tip="新建任务" id="new" onClick={() => pick()}>
          <SquarePen aria-hidden className="size-[17px]" />
          新建任务
        </Button>
        <Button variant="ghost" className={railItem} data-tip="搜索历史（⌘ K）" onClick={find}>
          <Search className="size-[17px]" aria-hidden />
          搜索历史
          <kbd aria-hidden className="ml-auto text-[11px] text-muted-foreground">
            ⌘ K
          </kbd>
        </Button>
        <a href="../focus/" className={railItem} data-tip="专注输入">
          <Maximize2 className="size-[17px]" aria-hidden />
          专注输入
        </a>
      </nav>
      <div className="flex-1 min-h-0 overflow-y-auto">
        {state.mode !== 'code' && (
          <Collapsible className="mt-4" open={expanded} onOpenChange={toggleProjects}>
            <CollapsibleTrigger
              className="inline-flex h-7 cursor-pointer items-center gap-1 rounded-lg px-2 text-xs text-muted-foreground hover:bg-accent focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring focus-visible:outline-none"
              data-tip={expanded ? '收起项目' : '展开项目'}
            >
              项目
              <motion.span animate={{ rotate: expanded ? 0 : -90 }} transition={curve(reduce)}>
                <ChevronDown className="size-3" aria-hidden />
              </motion.span>
            </CollapsibleTrigger>
            <CollapsibleContent>
              <motion.div
                initial={reduce ? false : { opacity: 0, y: -3 }}
                animate={{ opacity: 1, y: 0 }}
                transition={curve(reduce)}
              >
                {projects.map(({ name }) => {
                  const selected = state.project === name
                  const Icon = selected ? FolderOpen : Folder
                  return (
                    <Button
                      key={name}
                      variant="ghost"
                      className={railItem + ' aria-current:bg-[var(--yi-accent-soft)]'}
                      aria-current={selected ? 'true' : undefined}
                      data-tip={'打开项目：' + name}
                      onClick={() => project(name)}
                    >
                      <Icon aria-hidden className="size-4" />
                      {name}
                    </Button>
                  )
                })}
              </motion.div>
            </CollapsibleContent>
          </Collapsible>
        )}
        <div className="mt-5 flex items-center justify-between pl-2 text-xs text-muted-foreground">
          <h2>{filter === '全部' ? '最近任务' : filter}</h2>
          <DropdownMenu>
            <DropdownMenuTrigger
              className={iconButton}
              aria-label="筛选最近任务"
              data-tip="筛选和排序最近任务"
            >
              <ListFilter className="size-3.5" aria-hidden />
            </DropdownMenuTrigger>
            <DropdownMenuContent className={menuPanel}>
              <DropdownMenuRadioGroup value={filter} onValueChange={filterBy}>
                {filters.map((name) => (
                  <DropdownMenuRadioItem
                    closeOnClick
                    key={name}
                    className={itemClass}
                    data-tip={'筛选' + name}
                    value={name}
                  >
                    {name}
                  </DropdownMenuRadioItem>
                ))}
              </DropdownMenuRadioGroup>
              <DropdownMenuSeparator />
              <DropdownMenuRadioGroup aria-label="任务排序" value={order} onValueChange={sortBy}>
                {sortOrders.map((name) => (
                  <DropdownMenuRadioItem
                    closeOnClick
                    key={name}
                    className={itemClass}
                    data-tip={name + '，固定任务优先'}
                    value={name}
                  >
                    {name}
                  </DropdownMenuRadioItem>
                ))}
              </DropdownMenuRadioGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
        <div className="space-y-0.5 pb-4">
          {!items.length && (
            <p className="px-2 py-2 text-xs text-muted-foreground">
              {filter === '全部' ? '还没有历史任务' : '没有匹配的任务'}
            </p>
          )}
          {items.map((item) => {
            const Icon =
              item.mode === 'work'
                ? BriefcaseBusiness
                : item.mode === 'code'
                  ? SquareTerminal
                  : MessageSquare
            const pin = item.pinned ? '取消固定' : '固定任务'
            return (
              <motion.div
                key={item.id}
                layout={reduce ? false : 'position'}
                transition={curve(reduce, 0.22)}
                className="group relative flex items-center"
              >
                <Button
                  variant="ghost"
                  className={railItem + ' pr-8 aria-current:bg-[var(--yi-accent-soft)]'}
                  aria-current={item.id === state.session?.id ? 'true' : undefined}
                  data-tip={'打开历史任务：' + item.title}
                  onClick={() => pick(item)}
                >
                  <Icon aria-hidden className="size-4" />
                  <span className="truncate">{item.title}</span>
                  {item.project && !state.project && (
                    <span className="ml-auto text-[11px] text-muted-foreground">{item.project}</span>
                  )}
                </Button>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  data-tip={pin}
                  aria-label={pin}
                  className={
                    'absolute right-0 rounded-lg ' +
                    (item.pinned
                      ? ''
                      : 'opacity-0 group-hover:opacity-100 focus-visible:opacity-100 pointer-coarse:opacity-100')
                  }
                  onClick={() => actions.pin(item.id)}
                >
                  {item.pinned ? <PinOff aria-hidden /> : <Pin aria-hidden />}
                </Button>
              </motion.div>
            )
          })}
        </div>
      </div>
      <a href="../settings/" className={railItem + ' h-11'} data-tip="工作台设置">
        <span
          className="flex size-6 items-center justify-center rounded-full bg-foreground text-[11px] font-medium text-background"
          aria-hidden
        >
          J
        </span>
        工作台设置
        <Settings2 className="ml-auto size-4" aria-hidden />
      </a>
    </div>
  )
}
