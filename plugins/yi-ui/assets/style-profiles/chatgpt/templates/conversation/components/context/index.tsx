'use client'
import { useState } from 'react'
import { motion } from 'motion/react'
import { ChevronDown, CornerDownLeft } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import { Collapsible, CollapsibleTrigger, CollapsibleContent } from '@/components/ui/collapsible'
import { curve, focusInput } from '../../appearance'
import { checklist, snippet, reviews, type Workspace, type Conversation } from '../../workspace'
import ChoiceMenu from '../choice-menu/index'
export default function Context({
  state,
  actions,
  reduce,
}: {
  state: Workspace
  actions: Conversation
  reduce: boolean
}) {
  const [open, setOpen] = useState(false)
  if (state.mode === 'chat') return null
  const count = state.plan.filter(Boolean).length
  const tip = (open ? '收起' : '展开') + '空列表示例'
  return (
    <motion.aside
      aria-label="任务上下文"
      initial={reduce ? false : { opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={curve(reduce)}
      className="mb-3 w-full min-w-0 rounded-2xl border border-border bg-muted/60 p-3 text-[13px]"
    >
      {state.mode === 'work' ? (
        <>
          <div className="flex items-center justify-between">
            <h2 className="font-medium">任务清单</h2>
            <span className="text-xs tabular-nums text-muted-foreground" id="plan-count">
              {count}/3
            </span>
            <span id="plan-progress" className="sr-only">
              已完成 {count} / 3 项
            </span>
          </div>
          <div className="my-2 h-1 overflow-hidden rounded-full bg-accent">
            <motion.div
              className="h-full origin-left rounded-full bg-primary"
              initial={false}
              animate={{ scaleX: count / 3 }}
              transition={curve(reduce, 0.25)}
            />
          </div>
          <div className="flex flex-wrap gap-x-5 gap-y-1">
            {checklist.map((name, i) => (
              <Label key={name} className="min-h-7 cursor-pointer gap-2 text-[13px] font-normal">
                <Checkbox
                  aria-label={name}
                  data-tip={state.plan[i] ? '取消完成' : '标为完成'}
                  checked={state.plan[i]}
                  onCheckedChange={(v) => actions.check(i, v)}
                />
                <span className={state.plan[i] ? 'text-muted-foreground line-through' : ''}>{name}</span>
              </Label>
            ))}
          </div>
        </>
      ) : (
        <div id="snippet">
          <div className="flex flex-wrap items-center justify-between gap-1">
            <h2 className="font-medium">代码片段</h2>
            <ChoiceMenu
              name="代码回复方式"
              id="review"
              reduce={reduce}
              value={state.review}
              change={actions.review}
              items={reviews}
            />
          </div>
          <Collapsible open={open} onOpenChange={setOpen}>
            <div className="flex flex-wrap items-center justify-between gap-1">
              <CollapsibleTrigger
                data-tip={tip}
                className="inline-flex cursor-pointer items-center gap-1 rounded-lg py-1.5 hover:underline"
              >
                <motion.span animate={{ rotate: open ? 180 : 0 }} transition={curve(reduce)}>
                  <ChevronDown className="size-3.5" aria-hidden />
                </motion.span>
                查看空列表示例
              </CollapsibleTrigger>
              <Button
                variant="outline"
                size="sm"
                className="rounded-full"
                data-tip="将示例代码加入输入框"
                onClick={() => {
                  actions.edit({ ...state.draft, text: snippet })
                  focusInput()
                }}
              >
                <CornerDownLeft aria-hidden />
                加入输入框
              </Button>
            </div>
            <CollapsibleContent>
              <motion.pre
                initial={reduce ? false : { opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                transition={curve(reduce)}
                className="mt-2 overflow-x-auto rounded-xl bg-card p-3 text-xs"
              >
                <code>{snippet}</code>
              </motion.pre>
            </CollapsibleContent>
          </Collapsible>
        </div>
      )}
    </motion.aside>
  )
}
