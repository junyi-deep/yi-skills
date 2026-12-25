'use client'
import { useState, useSyncExternalStore, useEffect } from 'react'
import { PanelLeft, SquarePen, Search } from 'lucide-react'
import { motion } from 'motion/react'
import { Button } from '@/components/ui/button'
import Rail from '../../components/rail/index'
import Conversation from '../../components/conversation/index'
import History from '../../components/history/index'
import IconTooltip from '../../components/icon-tooltip/index'
import { createDesk, iconClass, entrance } from '../../desk'
export default function Workspace() {
  const [desk] = useState(createDesk)
  const s = useSyncExternalStore(desk.subscribe, desk.get, desk.get)
  useEffect(() => desk.mount('chat'), [desk])
  return (
    <div className="flex h-dvh min-w-0 overflow-hidden bg-background text-foreground antialiased">
      <IconTooltip />
      <a className="sr-only focus:not-sr-only" href="#main">
        跳到主要内容
      </a>
      <Rail desk={desk} s={s} />
      {s.mobile && s.rail && (
        <Button
          aria-label="收起导航"
          data-tip="收起导航"
          className="fixed inset-0 z-20 h-dvh w-full rounded-none bg-[var(--yi-scrim)] hover:bg-[var(--yi-scrim)]"
          onClick={() => desk.patch({ rail: false })}
        />
      )}
      <main id="main" tabIndex={-1} inert={s.mobile && s.rail} className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-[54px] shrink-0 items-center gap-1 px-3">
          {!s.rail && (
            <Button
              id="rail-toggle"
              className={iconClass}
              aria-label="侧栏"
              aria-expanded={false}
              data-tip="展开侧栏"
              variant="ghost"
              onClick={() => desk.patch({ rail: true })}
            >
              <PanelLeft aria-hidden />
            </Button>
          )}
          {s.active ? (
            <h1 className="min-w-0 truncate pl-1 text-sm font-medium">{s.active.title}</h1>
          ) : (
            <span className="truncate pl-1 text-sm text-muted-foreground">{s.project}</span>
          )}
          {!s.rail && (
            <div className="ml-auto flex gap-1">
              <Button
                variant="ghost"
                aria-label="搜索会话"
                data-tip="搜索会话"
                className={iconClass}
                onClick={() => desk.patch({ search: true, query: '', selected: -1 })}
              >
                <Search aria-hidden />
              </Button>
              <Button
                variant="ghost"
                aria-label="新建会话"
                data-tip="新建会话"
                className={iconClass}
                onClick={() => desk.open()}
              >
                <SquarePen aria-hidden />
              </Button>
            </div>
          )}
        </header>
        <Conversation desk={desk} s={s} />
      </main>
      <History desk={desk} s={s} />
      {s.toast && (
        <motion.div
          className="fixed inset-x-3 bottom-4 z-50 mx-auto w-fit rounded-xl bg-foreground px-4 py-2 text-sm text-background"
          role="alert"
          initial={entrance(s.reduced)}
          animate={{ opacity: 1, y: 0 }}
        >
          {s.toast}
        </motion.div>
      )}
    </div>
  )
}
