'use client'
import { useEffect, useRef } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { ensureTips } from '../../../kit/tooltip.js'
import { mount } from './controller.js'
import { CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
export default function ContextMenuPattern() {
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
      data-component="context-menu"
      initial={reduce ? false : { opacity: 0, y: 3 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.16 }}
    >
      <CardTitle>
        <h2>上下文菜单</h2>
      </CardTitle>
      <Button popoverTarget="actions" type="button" variant="ghost">
        文件操作
      </Button>
      <div id="actions" popover="auto">
        <div className="stack">
          <Button type="button" variant="ghost">
            查看路径
          </Button>
          <Button type="button" variant="ghost">
            查看类型
          </Button>
        </div>
      </div>
      <output />
    </motion.section>
  )
}
