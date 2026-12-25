'use client'
import { useState } from 'react'
import { motion, AnimatePresence } from 'motion/react'
import { ArrowUp, FileText, Plus, Square, X, Paperclip, Image } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Input } from '@/components/ui/input'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { curve, focusInput, iconButton, itemClass, menuPanel, models } from '../../appearance'
import type { Workspace, Conversation } from '../../workspace'
import Status from '../status/index'
import ChoiceMenu from '../choice-menu/index'
type Props = { state: Workspace; actions: Conversation; reduce: boolean }
export default function Composer({ state, actions, reduce }: Props) {
  const [expanded, setExpanded] = useState(false)
  const { files, text } = state.draft,
    busy = state.busy
  const ready = busy || !!text.trim() || files.length > 0
  const choose = (images: boolean) => {
    const input = document.getElementById('yi-attachments') as HTMLInputElement
    input.accept = images ? 'image/*' : ''
    input.click()
  }
  const attach = (list: FileList | null) => {
    const incoming = Array.from(list ?? []).map((file) => file.name)
    actions.edit({ text, files: [...new Set(files.concat(incoming))] })
    focusInput()
  }
  return (
    <motion.div
      layout={reduce ? false : 'position'}
      transition={curve(reduce, 0.24)}
      className="compose relative w-full rounded-[var(--yi-radius-compact)] border border-border bg-card p-2 shadow-[var(--yi-shadow-composer)] transition-shadow focus-within:outline-2 focus-within:outline-offset-1 focus-within:outline-[var(--yi-focus)]"
      onDragOver={(event) => event.preventDefault()}
      onDrop={(event) => {
        event.preventDefault()
        attach(event.dataTransfer.files)
      }}
    >
      <Input
        id="yi-attachments"
        type="file"
        multiple
        tabIndex={-1}
        className="hidden"
        aria-label="选择附件"
        onChange={(e) => {
          attach(e.currentTarget.files)
          e.currentTarget.value = ''
        }}
      />
      <div className={files.length ? 'flex gap-2 overflow-x-auto px-1 pt-1 pb-2' : ''}>
        <AnimatePresence initial={false}>
          {files.map((name) => (
            <motion.div
              key={name}
              initial={reduce ? false : { opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.92 }}
              transition={curve(reduce)}
              className="flex max-w-52 shrink-0 items-center gap-2 rounded-2xl border border-border bg-background py-1.5 pr-1 pl-2"
            >
              <FileText aria-hidden className="size-5 shrink-0" />
              <span className="truncate text-[13px]">{name}</span>
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                className="rounded-full"
                aria-label={'移除附件 ' + name}
                data-tip="移除附件"
                onClick={() => {
                  actions.edit({ text, files: files.filter((x) => x !== name) })
                  focusInput()
                }}
              >
                <X aria-hidden />
              </Button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
      <Textarea
        id="chat-prompt"
        rows={1}
        aria-label="输入任务"
        placeholder={state.mode === 'code' ? '让 Codex 编写代码或解答问题' : '有问题，尽管问'}
        value={text}
        className="max-h-44 min-h-10 resize-none rounded-none border-none bg-transparent px-3 py-2 text-[15px] leading-6 shadow-none outline-none focus-visible:ring-0 md:text-[15px] dark:bg-transparent"
        onChange={(e) => actions.edit({ files, text: e.target.value })}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing && e.keyCode !== 229) {
            e.preventDefault()
            if (ready && !busy) actions.send()
          }
        }}
      />
      <div className="flex items-center justify-between gap-1">
        <DropdownMenu open={expanded} onOpenChange={setExpanded}>
          <DropdownMenuTrigger className={iconButton} aria-label="添加附件" data-tip="添加文件或照片">
            <motion.span animate={{ rotate: expanded ? 45 : 0 }} transition={curve(reduce)}>
              <Plus aria-hidden className="size-5" />
            </motion.span>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" side="top" className={menuPanel}>
            <DropdownMenuItem
              className={itemClass}
              data-tip="从本机选择文件"
              onClick={() => choose(false)}
            >
              <Paperclip aria-hidden />
              添加文件
            </DropdownMenuItem>
            <DropdownMenuItem
              className={itemClass}
              data-tip="从本机选择图片"
              onClick={() => choose(true)}
            >
              <Image aria-hidden />
              添加照片
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        <div className="ml-auto flex min-w-0 items-center gap-1">
          <Status state={state.feedback} reduce={reduce} />
          <ChoiceMenu
            id="reply-style"
            name="思考方式"
            items={models}
            value={state.model}
            reduce={reduce}
            change={actions.model}
          />
          <Button
            type="button"
            size="icon"
            className="compose-send size-8 rounded-full border-none bg-primary p-0 text-primary-foreground hover:bg-primary/85 aria-disabled:cursor-default aria-disabled:opacity-35"
            aria-label={busy ? '停止回复' : '发送'}
            data-tip={busy ? '停止回复' : ready ? '发送（回车）' : '输入任务或添加附件后发送'}
            aria-disabled={!ready}
            onClick={() => {
              if (ready) actions.send()
            }}
          >
            <motion.span
              key={String(busy)}
              initial={reduce ? false : { scale: 0.55, opacity: 0.5 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={curve(reduce)}
            >
              {busy ? (
                <Square fill="currentColor" className="size-3" aria-hidden />
              ) : (
                <ArrowUp strokeWidth={2.5} className="size-5" aria-hidden />
              )}
            </motion.span>
          </Button>
        </div>
      </div>
    </motion.div>
  )
}
