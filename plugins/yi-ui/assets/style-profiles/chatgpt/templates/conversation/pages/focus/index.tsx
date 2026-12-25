'use client'
import { useState, useSyncExternalStore, useEffect } from 'react'
import { motion } from 'motion/react'
import { ArrowLeft, Info } from 'lucide-react'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Badge } from '@/components/ui/badge'
import Composer from '../../components/composer/index'
import IconTooltip from '../../components/icon-tooltip/index'
import { createWorkspace } from '../../workspace'
import { appearance, observeAppearance, curve, iconButton } from '../../appearance'
export default function Focus() {
  const [actions] = useState(() => createWorkspace(true))
  const state = useSyncExternalStore(actions.subscribe, actions.snapshot, actions.snapshot)
  const [{ reduce }, setSettings] = useState(appearance)
  useEffect(() => observeAppearance(setSettings), [])
  useEffect(() => actions.dispose, [actions])
  const response = state.session?.messages.at(-1)
  return (
    <main className="yi-conversation flex min-h-dvh flex-col gap-3 bg-background p-3">
      <IconTooltip />
      <header className="flex items-center justify-between">
        <a href="../workspace/" aria-label="返回工作台" data-tip="返回工作台" className={iconButton}>
          <ArrowLeft className="size-4" aria-hidden />
        </a>
        <Badge variant="secondary" className="rounded-full font-normal text-muted-foreground">
          临时对话
        </Badge>
        <Popover>
          <PopoverTrigger className={iconButton} aria-label="附件说明" data-tip="附件说明">
            <Info aria-hidden className="size-4" />
          </PopoverTrigger>
          <PopoverContent
            align="end"
            id="attachment-help"
            className="max-w-[calc(100vw-28px)] rounded-2xl p-4 text-[13px]"
          >
            <motion.p
              initial={reduce ? false : { opacity: 0, y: -3 }}
              animate={{ opacity: 1, y: 0 }}
              transition={curve(reduce)}
            >
              附件仅记录名称，示例回复留在当前页，关闭后不保留历史。
            </motion.p>
          </PopoverContent>
        </Popover>
      </header>
      <motion.div
        className="mx-auto my-auto w-full max-w-[620px] pb-[10vh]"
        initial={reduce ? false : { opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={curve(reduce, 0.24)}
      >
        <h1 className="mb-6 text-center text-[25px] font-medium tracking-tight">专注输入</h1>
        <Composer state={state} actions={actions} reduce={reduce} />
        {response?.role === 'assistant' && (
          <motion.p
            aria-label="示例回复"
            className="mt-6 px-4 text-[15px] leading-7 whitespace-pre-wrap"
            initial={reduce ? false : { opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={curve(reduce)}
          >
            {response.text}
          </motion.p>
        )}
      </motion.div>
    </main>
  )
}
