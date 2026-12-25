'use client'
import { useEffect, useState } from 'react'
import { motion } from 'motion/react'
import { ArrowLeft, SunMoon, Sparkles, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog'
import { Separator } from '@/components/ui/separator'
import IconTooltip from '../../components/icon-tooltip/index'
import ChoiceMenu from '../../components/choice-menu/index'
import Status from '../../components/status/index'
import { idle, clearHistory } from '../../workspace'
import {
  appearance,
  observeAppearance,
  curve,
  iconButton,
  saveAppearance,
  themes,
  motions,
} from '../../appearance'
export default function Settings() {
  const [prefs, update] = useState(appearance)
  const [feedback, notify] = useState(idle),
    [confirm, ask] = useState(false)
  useEffect(() => observeAppearance(update), [])
  function set(key: 'theme' | 'motion', value: string) {
    if (!saveAppearance({ ...prefs, [key]: value })) {
      notify({ kind: 'error', text: '当前浏览器无法保存设置，已保留原设置' })
      return
    }
    window.dispatchEvent(new Event('yi-appearance'))
    notify({ kind: 'success', text: '设置已保存' })
  }
  function clear() {
    ask(false)
    notify(
      clearHistory()
        ? { kind: 'success', text: '本地历史已清除' }
        : { kind: 'error', text: '无法清除本地历史，请重试' },
    )
  }
  return (
    <main className="yi-conversation min-h-dvh bg-background px-4 py-3 text-sm">
      <IconTooltip />
      <a href="../workspace/" aria-label="返回工作台" data-tip="返回工作台" className={iconButton}>
        <ArrowLeft className="size-4" aria-hidden />
      </a>
      <motion.section
        className="mx-auto mt-[9vh] max-w-[610px]"
        initial={prefs.reduce ? false : { y: 6, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={curve(prefs.reduce, 0.22)}
      >
        <div className="mb-7 flex items-center justify-between gap-3">
          <h1 className="shrink-0 text-[24px] font-semibold tracking-tight">工作台设置</h1>
          <Status state={feedback} reduce={prefs.reduce} />
        </div>
        <h2 className="mb-1 text-[13px] text-muted-foreground">外观</h2>
        <div className="flex min-h-14 items-center gap-2">
          <SunMoon className="size-4" aria-hidden />
          <span className="mr-auto">颜色主题</span>
          <ChoiceMenu
            name="颜色主题"
            id="theme"
            items={themes}
            value={prefs.theme}
            change={(v) => set('theme', v)}
            reduce={prefs.reduce}
          />
        </div>
        <Separator />
        <div className="flex min-h-14 items-center gap-2">
          <Sparkles className="size-4" aria-hidden />
          <span className="mr-auto">动效</span>
          <ChoiceMenu
            name="动效"
            id="motion"
            items={motions}
            value={prefs.motion}
            change={(v) => set('motion', v)}
            reduce={prefs.reduce}
          />
        </div>
        <h2 className="mt-8 mb-3 text-[13px] text-muted-foreground">数据控制</h2>
        <div className="flex items-center justify-between gap-2">
          <span>删除此浏览器中的所有任务及消息</span>
          <Button
            variant="outline"
            className="rounded-full text-destructive hover:bg-destructive/10 hover:text-destructive"
            data-tip="清除本地历史"
            onClick={() => ask(true)}
          >
            <Trash2 aria-hidden />
            清除历史
          </Button>
        </div>
        <Dialog open={confirm} onOpenChange={ask}>
          <DialogContent
            className="rounded-[var(--yi-radius-dialog)] p-5 sm:max-w-[410px]"
            showCloseButton={false}
          >
            <DialogTitle>清除本地演示历史？</DialogTitle>
            <DialogDescription>当前浏览器中的任务和消息将永久删除。此操作无法撤销。</DialogDescription>
            <div className="flex justify-end gap-2">
              <Button autoFocus variant="outline" className="rounded-full" onClick={() => ask(false)}>
                取消
              </Button>
              <Button
                className="rounded-full bg-destructive text-[var(--yi-canvas)] hover:bg-destructive/85"
                onClick={clear}
              >
                确认清除
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </motion.section>
    </main>
  )
}
