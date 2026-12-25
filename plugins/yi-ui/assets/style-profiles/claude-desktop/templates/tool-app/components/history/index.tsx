import { motion } from 'motion/react'
import { Search, X, MessageCircle, CornerDownLeft } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog'
import { focusLater, entrance, dialogClass, iconClass, searchInput, type View } from '../../desk'
export default function History({ s, desk }: View) {
  const list = desk.results()
  return (
    <Dialog open={s.search} onOpenChange={(search) => desk.patch({ search })}>
      <DialogContent
        showCloseButton={false}
        className={dialogClass}
        initialFocus={() => document.getElementById('history-query')}
      >
        <DialogTitle className="sr-only">搜索会话</DialogTitle>
        <motion.div
          initial={entrance(s.reduced)}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: s.reduced ? 0 : 0.14 }}
        >
          <div className="flex items-center border-b border-border px-3 py-2">
            <Search aria-hidden className="size-4 text-muted-foreground" />
            <Input
              id="history-query"
              type="search"
              aria-label="会话关键字"
              value={s.query}
              className={searchInput}
              onChange={(e) => desk.patch({ query: e.target.value, selected: -1 })}
              onKeyDown={(e) => desk.navigateResults(e.nativeEvent, true)}
              placeholder="搜索会话或消息…"
            />
            {s.query && (
              <Button
                variant="ghost"
                className={iconClass}
                aria-label="清空搜索"
                data-tip="清空搜索"
                onClick={() => {
                  desk.patch({ query: '', selected: -1 })
                  focusLater('history-query')
                }}
              >
                <X aria-hidden />
              </Button>
            )}
            <Button
              variant="ghost"
              className={iconClass}
              aria-label="关闭"
              data-tip="关闭"
              onClick={() => desk.patch({ search: false })}
            >
              <X aria-hidden />
            </Button>
          </div>
          <div className="max-h-[50dvh] overflow-y-auto p-2">
            <p className="px-3 py-2 text-xs text-muted-foreground">
              {list.length ? (s.query ? '搜索结果' : '最近会话') : '没有匹配的会话。'}
            </p>
            {list.map(({ thread, preview }, i) => (
              <Button
                id={'result-' + i}
                key={i}
                variant="ghost"
                aria-label={thread.title}
                data-tip={'打开会话：' + thread.title}
                onClick={() => desk.open(thread)}
                className={
                  'h-auto w-full justify-start gap-3 rounded-xl px-3 py-2.5 text-left ' +
                  (i === s.selected ? 'bg-accent' : '')
                }
              >
                <MessageCircle aria-hidden className="text-muted-foreground" />
                <span className="grid min-w-0 flex-1 gap-1">
                  <span className="truncate">{thread.title}</span>
                  <small className="truncate font-normal text-muted-foreground">{preview}</small>
                </span>
                {i === s.selected && <CornerDownLeft aria-hidden />}
              </Button>
            ))}
          </div>
        </motion.div>
      </DialogContent>
    </Dialog>
  )
}
