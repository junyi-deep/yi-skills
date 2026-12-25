import { useEffect, useRef } from 'react'
import { motion } from 'motion/react'
import { BookOpenText, CheckCheck, ListTree } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  prompts,
  promptLabels,
  rays,
  serif,
  instant,
  spring,
  entrance,
  focusLater,
  type View,
} from '../../desk'
import Composer from '../composer/index'
const icons = [CheckCheck, BookOpenText, ListTree]
export default function Conversation({ desk, s }: View) {
  const body = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (body.current) body.current.scrollTop = body.current.scrollHeight
  }, [s.active])
  return (
    <section
      className={'flex min-h-0 flex-1 flex-col px-3 sm:px-6 ' + (!s.active ? 'overflow-y-auto' : '')}
    >
      {s.active ? (
        <div
          key={s.active.title}
          ref={body}
          className="min-h-0 flex-1 overflow-y-auto"
          aria-live="polite"
          aria-label="会话消息"
        >
          <div className="mx-auto max-w-[684px] space-y-7 py-7">
            {s.active.messages.map(({ role, text }, i) => (
              <motion.article
                key={i}
                initial={entrance(s.reduced)}
                animate={{ opacity: 1, y: 0 }}
                transition={s.reduced ? instant : { duration: 0.16 }}
                className={
                  'message whitespace-pre-wrap [overflow-wrap:anywhere] ' +
                  (role === 'user'
                    ? 'ml-auto w-fit max-w-[82%] rounded-[18px] bg-[var(--yi-accent-soft)] px-4 py-2.5 text-[15px]'
                    : serif + ' text-[17px] leading-[1.8]')
                }
              >
                {text}
              </motion.article>
            ))}
            {s.pending && (
              <div className="flex gap-1" aria-hidden>
                {[0, 1, 2].map((n) => (
                  <motion.span
                    key={n}
                    className="size-1.5 rounded-full bg-primary"
                    animate={{ y: s.reduced ? 0 : [0, -4, 0] }}
                    transition={{ repeat: s.reduced ? 0 : Infinity, delay: n * 0.11, duration: 0.62 }}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      ) : null}
      <div
        className={
          'mx-auto w-full max-w-[684px] ' + (s.active ? 'py-4' : 'my-auto py-10 min-[721px]:pb-[15dvh]')
        }
      >
        {!s.active && (
          <motion.h1
            key={s.project}
            initial={entrance(s.reduced)}
            animate={{ opacity: 1, y: 0 }}
            transition={s.reduced ? instant : spring}
            className={
              serif +
              ' mb-7 flex items-center justify-center gap-3 text-center text-[clamp(1.65rem,3vw,2.5rem)] font-medium tracking-tight'
            }
          >
            <motion.svg
              aria-hidden
              className="size-[1em] text-[var(--yi-emblem)]"
              viewBox="0 0 40 40"
              fill="currentColor"
              initial={s.reduced ? false : { rotate: -14 }}
              animate={{ rotate: 0 }}
              transition={s.reduced ? instant : spring}
            >
              {rays.map(([angle, len]) => (
                <path
                  key={angle}
                  d={'M18 21 L18 ' + (20 - len) + ' l3 -1 L22 21Z'}
                  transform={'rotate(' + angle + ' 20 20)'}
                />
              ))}
            </motion.svg>
            {s.project === '编辑工作台' ? '今天想写点什么？' : s.project}
          </motion.h1>
        )}
        <Composer s={s} desk={desk} />
        {!s.active && (
          <div className="mt-4 flex flex-wrap justify-center gap-2" aria-label="示例任务">
            {prompts.map((task, i) => {
              const Icon = icons[i]
              return (
                <motion.div
                  key={task}
                  whileHover={s.reduced ? {} : { y: -1.5 }}
                  whileTap={s.reduced ? {} : { scale: 0.97 }}
                  transition={s.reduced ? instant : spring}
                >
                  <Button
                    variant="outline"
                    className="h-8 gap-1.5 rounded-full border-border bg-transparent px-3 text-[13px] font-normal text-muted-foreground shadow-none pointer-coarse:h-11"
                    data-tip={task}
                    aria-label={task}
                    onClick={() => {
                      desk.patch({ draft: task })
                      focusLater('prompt')
                    }}
                  >
                    <Icon className="size-3.5" aria-hidden />
                    {promptLabels[i]}
                  </Button>
                </motion.div>
              )
            })}
          </div>
        )}
      </div>
    </section>
  )
}
