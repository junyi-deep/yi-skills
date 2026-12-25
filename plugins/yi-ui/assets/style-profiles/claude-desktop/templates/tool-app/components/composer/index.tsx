import { motion, AnimatePresence } from 'motion/react'
import { ArrowUp, Square, Plus, Paperclip, X, FileText, FolderClosed } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu'
import { iconClass, menuClass, projects, spring, instant, type View } from '../../desk'
import OptionMenu from '../option-menu/index'
import Feedback from '../feedback/index'
export default function Composer({ s, desk }: View) {
  const send = s.pending ? '停止回复' : '发送'
  return (
    <motion.div
      layout={s.reduced ? false : 'position'}
      transition={s.reduced ? instant : spring}
      className="composer rounded-[var(--yi-radius-composer)] border border-border bg-card p-2.5 shadow-[var(--yi-shadow-input)] focus-within:outline-2 focus-within:outline-ring"
    >
      <div className="flex flex-wrap gap-1">
        <AnimatePresence initial={false}>
          {s.files.map((name) => (
            <motion.div
              key={name}
              initial={s.reduced ? false : { opacity: 0, y: 3 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: s.reduced ? 0 : 0.14 }}
              className="mb-2 flex max-w-full items-center gap-2 rounded-lg border border-border pl-2 text-xs"
            >
              <Paperclip className="size-3.5" aria-hidden />
              <span className="truncate">{name}</span>
              <Button
                variant="ghost"
                className={iconClass}
                aria-label={'移除附件 ' + name}
                data-tip={'移除附件 ' + name}
                onClick={() => desk.patch({ files: s.files.filter((f) => f !== name) })}
              >
                <X aria-hidden />
              </Button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
      <Textarea
        id="prompt"
        aria-label="输入消息"
        value={s.draft}
        placeholder="今天想做什么？"
        rows={2}
        className="max-h-[min(30dvh,230px)] min-h-14 resize-none rounded-none border-0 bg-transparent px-2 pt-1 text-base! leading-6 shadow-none focus-visible:ring-0 dark:bg-transparent"
        onChange={(e) => desk.patch({ draft: e.target.value })}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
            e.preventDefault()
            if (!s.pending) desk.submit()
          }
        }}
      />
      <div className="flex items-center gap-1">
        <Input
          type="file"
          id="attach"
          multiple
          className="hidden"
          aria-label="选择附件"
          onChange={(event) => {
            desk.attach(event.target.files)
            event.target.value = ''
          }}
        />
        <DropdownMenu>
          <DropdownMenuTrigger
            render={<Button variant="ghost" className={iconClass + ' rounded-full'} />}
            aria-label="添加"
            data-tip="添加附件或切换项目"
          >
            <Plus aria-hidden className="size-[19px]" />
          </DropdownMenuTrigger>
          <DropdownMenuContent className={menuClass} side="top">
            <DropdownMenuItem
              data-tip="只读取所选文件名"
              onClick={() => document.getElementById('attach')?.click()}
            >
              <FileText aria-hidden />
              添加文件或照片
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            {projects.map((p) => (
              <DropdownMenuItem
                key={p}
                data-tip={'切换到' + p}
                onClick={() => desk.patch({ project: p })}
              >
                <FolderClosed aria-hidden />
                {p}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
        <div className="ml-auto flex min-w-0 items-center gap-1">
          <Feedback id="feedback" value={s.notice} reduced={s.reduced} />
          <OptionMenu desk={desk} s={s} />
          <Button
            className="send size-8 shrink-0 rounded-[10px] bg-primary px-0 text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-40 pointer-coarse:size-11"
            disabled={!s.pending && !s.draft.trim() && !s.files.length}
            aria-label={send}
            data-tip={s.pending ? send : '发送消息（Enter）'}
            onClick={desk.submit}
          >
            <motion.span
              key={send}
              initial={s.reduced ? false : { opacity: 0.3, scale: 0.7, rotate: -18 }}
              animate={{ opacity: 1, scale: 1, rotate: 0 }}
              transition={s.reduced ? instant : spring}
            >
              {s.pending ? (
                <Square className="size-3.5 fill-current" aria-hidden />
              ) : (
                <ArrowUp aria-hidden className="size-[19px]" />
              )}
            </motion.span>
          </Button>
        </div>
      </div>
    </motion.div>
  )
}
