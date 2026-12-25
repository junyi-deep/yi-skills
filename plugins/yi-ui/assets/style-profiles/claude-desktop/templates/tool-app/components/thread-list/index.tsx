import { motion } from 'motion/react'
import { ChevronDown, Ellipsis, ListFilter, MessagesSquare, Pin, PinOff } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Collapsible, CollapsibleTrigger, CollapsibleContent } from '@/components/ui/collapsible'
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
} from '@/components/ui/dropdown-menu'
import {
  threadRows,
  railAction,
  railHeading,
  periods,
  navClass,
  menuClass,
  entrance,
  type View,
} from '../../desk'

export default function ThreadList({ s, desk, pinned = false }: View & { pinned?: boolean }) {
  const items = threadRows(s, pinned)
  if (pinned && !items.length) return null
  const action = pinned ? '取消置顶' : '置顶'
  const PinIcon = pinned ? PinOff : Pin
  const rows = items.map((item) => (
    <motion.div
      key={item.id}
      initial={entrance(s.reduced)}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: s.reduced ? 0 : 0.15 }}
      className={
        'group/row flex items-center rounded-lg hover:bg-accent focus-within:bg-accent ' +
        (s.active === item ? 'bg-[var(--yi-accent-soft)]' : '')
      }
    >
      <Button
        variant="ghost"
        id={'thread-' + item.id}
        className={navClass + ' flex-1 pr-0'}
        aria-current={s.active === item ? 'page' : undefined}
        data-tip={'打开历史会话：' + item.title}
        onClick={() => desk.open(item)}
      >
        {pinned ? (
          <Pin className="text-muted-foreground" aria-hidden />
        ) : (
          <MessagesSquare className="text-muted-foreground" aria-hidden />
        )}
        <span className="truncate">{item.title}</span>
      </Button>
      <DropdownMenu>
        <DropdownMenuTrigger
          render={<Button variant="ghost" className={railAction} />}
          aria-label={'更多操作：' + item.title}
          data-tip={'更多操作：' + item.title}
        >
          <Ellipsis aria-hidden />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className={menuClass + ' w-40'}>
          <DropdownMenuItem
            className="pointer-coarse:min-h-11"
            data-tip={action + '：' + item.title}
            onClick={() => desk.pin(item.id)}
          >
            <PinIcon aria-hidden />
            {action}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </motion.div>
  ))
  if (pinned)
    return (
      <section aria-label="已置顶" className="mb-3">
        <h2 className="px-2.5 py-2 text-xs font-medium text-muted-foreground">已置顶</h2>
        {rows}
      </section>
    )
  return (
    <Collapsible
      className="mb-3"
      open={s.historyOpen}
      onOpenChange={(historyOpen) => desk.patch({ historyOpen })}
    >
      <div className="group/row flex items-center">
        <CollapsibleTrigger
          className={railHeading}
          data-tip={s.historyOpen ? '收起最近会话' : '展开最近会话'}
        >
          最近会话
          <ChevronDown
            aria-hidden
            className="size-3 transition-transform group-aria-[expanded=false]:-rotate-90"
          />
        </CollapsibleTrigger>
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button
                variant="ghost"
                className={railAction + (s.period === 'day' ? '' : ' visible! bg-accent')}
              />
            }
            id="recent-filter"
            aria-label="筛选最近会话"
            data-tip={'筛选最近会话：' + periods.find(([id]) => id === s.period)?.[1]}
          >
            <ListFilter aria-hidden />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className={menuClass + ' w-44'}>
            <DropdownMenuRadioGroup
              value={s.period}
              onValueChange={(value) => desk.patch({ period: String(value), historyOpen: true })}
            >
              {periods.map(([id, label]) => (
                <DropdownMenuRadioItem
                  className="pointer-coarse:min-h-11"
                  key={id}
                  value={id}
                  closeOnClick
                  data-tip={'查看' + label + '的会话'}
                >
                  {label}
                </DropdownMenuRadioItem>
              ))}
            </DropdownMenuRadioGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      <CollapsibleContent>
        {rows.length ? (
          rows
        ) : (
          <p className="px-2.5 py-2 text-xs text-muted-foreground">该时段没有其他会话</p>
        )}
      </CollapsibleContent>
    </Collapsible>
  )
}
