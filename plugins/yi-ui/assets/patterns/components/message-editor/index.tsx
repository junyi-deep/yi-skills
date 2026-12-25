'use client'
import { useEffect, useRef } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { ensureTips } from '../../../kit/tooltip.js'
import { mount } from './controller.js'
import { CardTitle } from '@/components/ui/card'
import { Textarea } from '@/components/ui/textarea'
import { Button } from '@/components/ui/button'
export default function MessageEditorPattern() {
  const reduce = useReducedMotion()
  const root = useRef<HTMLElement>(null)
  useEffect(() => {
    ensureTips()
    return mount(root.current)
  }, [])
  return (
    <motion.section
      ref={root}
      className="min-w-0 text-card-foreground"
      data-component="message-editor"
      initial={reduce ? false : { opacity: 0, y: 3 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.16 }}
    >
      <CardTitle>
        <h2>消息输入器</h2>
      </CardTitle>
      <div className="stack">
        <Textarea rows={2} aria-label="消息内容" placeholder="输入任务，Shift + 回车换行" />
        <div className="row">
          <output>本地演示</output>
          <Button hidden type="button" variant="ghost">
            取消编辑
          </Button>
          <Button className="primary" disabled type="button" variant="ghost">
            发送
          </Button>
        </div>
      </div>
    </motion.section>
  )
}
