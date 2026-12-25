import { motion } from 'motion/react'
import { X } from 'lucide-react'
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog'
import { Button, buttonVariants } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  actionClass,
  iconClass,
  dialogClass,
  navClass,
  entrance,
  focusLater,
  type View,
} from '../../desk'
export default function SettingsDialog({ s, desk }: View) {
  const close = () => {
    if (s.reset) focusLater('reset-open')
    desk.patch({ menu: false, command: false, reset: false })
  }
  return (
    <Dialog
      open={s.command || s.menu || s.reset}
      onOpenChange={(open) => {
        if (!open) close()
      }}
    >
      <DialogContent
        className={dialogClass + ' p-5'}
        showCloseButton={false}
        initialFocus={() => document.getElementById(s.reset ? 'cancel-reset' : 'command-query')}
        finalFocus={false}
      >
        <motion.div
          initial={entrance(s.reduced)}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: s.reduced ? 0 : 0.16 }}
          className="grid gap-3"
        >
          <div className="flex items-center justify-between">
            <DialogTitle>{s.reset ? '重置工作区设置' : s.menu ? '章节' : '查找章节'}</DialogTitle>
            {!s.reset && (
              <Button
                variant="ghost"
                aria-label="关闭"
                data-tip="关闭"
                className={iconClass}
                onClick={close}
              >
                <X aria-hidden />
              </Button>
            )}
          </div>
          {s.reset ? (
            <>
              <DialogDescription>示例工作区将恢复默认名称和布局。</DialogDescription>
              <div className="flex justify-end gap-2">
                <Button variant="outline" id="cancel-reset" className={actionClass} onClick={close}>
                  取消
                </Button>
                <Button className={actionClass} onClick={desk.resetWorkspace}>
                  确认重置
                </Button>
              </div>
            </>
          ) : (
            <>
              {s.command && (
                <div className="flex gap-2">
                  <Input
                    autoComplete="off"
                    type="search"
                    id="command-query"
                    aria-label="搜索章节"
                    placeholder="搜索章节"
                    value={s.query}
                    onChange={(e) => desk.patch({ query: e.target.value, selected: -1 })}
                    onKeyDown={(e) => desk.navigateResults(e.nativeEvent)}
                  />
                  {s.query && (
                    <Button
                      variant="ghost"
                      className={iconClass}
                      aria-label="清空搜索"
                      data-tip="清空搜索"
                      onClick={() => {
                        desk.patch({ query: '', selected: -1 })
                        focusLater('command-query')
                      }}
                    >
                      <X aria-hidden />
                    </Button>
                  )}
                </div>
              )}
              <nav>
                {desk.matches().map(([id, name], i) => (
                  <a
                    key={id}
                    id={'result-' + i}
                    className={buttonVariants({
                      variant: 'ghost',
                      className: navClass + (s.selected === i ? ' bg-accent' : ''),
                    })}
                    href={'#' + id}
                    onClick={close}
                  >
                    {name}
                  </a>
                ))}
                {!desk.matches().length && '没有匹配的章节。'}
              </nav>
            </>
          )}
        </motion.div>
      </DialogContent>
    </Dialog>
  )
}
