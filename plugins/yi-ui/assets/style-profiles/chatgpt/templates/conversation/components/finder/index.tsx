'use client'
import { useState } from 'react'
import { motion } from 'motion/react'
import { X, Search, CircleX, MessageSquare } from 'lucide-react'
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { matches, type Session } from '../../workspace'
import { curve, iconButton } from '../../appearance'
import { move } from './move'
type Props = {
  open: boolean
  change: (v: boolean) => void
  items: Session[]
  pick: (item: Session) => void
  reduce: boolean
}
export default function Finder({ open, change, items, pick, reduce }: Props) {
  const [query, setQuery] = useState('')
  const [origin] = useState(() => document.activeElement)
  function toggle(value: boolean) {
    change(value)
    if (!value && origin instanceof HTMLElement) requestAnimationFrame(() => origin.focus())
  }
  const rows = matches(items, query)
  return (
    <Dialog open={open} onOpenChange={toggle}>
      <DialogContent
        showCloseButton={false}
        className="overflow-hidden rounded-[var(--yi-radius-dialog)] bg-card p-0 shadow-[var(--yi-shadow-float)] sm:max-w-[580px]"
        onKeyDown={(e) => move(e.nativeEvent)}
      >
        <DialogTitle className="sr-only">搜索历史</DialogTitle>
        <DialogDescription className="sr-only">
          查找任务标题和消息，方向键选择，回车打开。
        </DialogDescription>
        <motion.div
          initial={reduce ? false : { opacity: 0.4, y: 5 }}
          animate={{ opacity: 1, y: 0 }}
          transition={curve(reduce)}
        >
          <div className="flex h-14 items-center gap-2 border-b border-border px-3">
            <Search className="size-5 text-muted-foreground" aria-hidden />
            <Input
              autoFocus
              type="search"
              id="history-query"
              aria-label="搜索任务或消息"
              placeholder="搜索历史"
              className="min-w-0 flex-1 border-0 bg-transparent px-0 shadow-none focus-visible:ring-0 dark:bg-transparent [&::-webkit-search-cancel-button]:hidden"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            {query && (
              <Button
                variant="ghost"
                className={iconButton}
                aria-label="清空搜索"
                data-tip="清空搜索"
                onClick={() => {
                  setQuery('')
                  document.getElementById('history-query')?.focus()
                }}
              >
                <CircleX aria-hidden />
              </Button>
            )}
            <Button
              variant="ghost"
              className={iconButton}
              aria-label="关闭"
              data-tip="关闭"
              onClick={() => toggle(false)}
            >
              <X aria-hidden />
            </Button>
          </div>
          <div className="max-h-[56dvh] min-h-40 overflow-y-auto p-2" id="history-results">
            {rows.length ? (
              <p className="px-2 py-2 text-xs text-muted-foreground">
                {query ? '搜索结果' : '最近任务'}
              </p>
            ) : (
              <p className="py-12 text-center text-muted-foreground">
                {query ? '没有相关任务' : '还没有历史记录'}
              </p>
            )}
            {rows.map(({ item, excerpt }) => (
              <Button
                variant="ghost"
                className="flex h-auto w-full min-w-0 justify-start gap-3 rounded-xl p-2 text-left font-normal focus-visible:bg-accent"
                data-tip={'打开历史任务：' + item.title}
                key={item.id}
                onClick={() => pick(item)}
              >
                <MessageSquare aria-hidden />
                <span className="grid min-w-0 gap-1">
                  <span className="truncate">{item.title}</span>
                  <span className="truncate text-xs text-muted-foreground">{excerpt}</span>
                </span>
              </Button>
            ))}
          </div>
        </motion.div>
      </DialogContent>
    </Dialog>
  )
}
