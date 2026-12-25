'use client'
import { useEffect, useRef } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { ensureTips } from '../../../kit/tooltip.js'
import { mount } from './controller.js'
import { CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
export default function CommandPalettePattern() {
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
      data-component="command-palette"
      initial={reduce ? false : { opacity: 0, y: 3 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.16 }}
    >
      <CardTitle>
        <h2>命令面板</h2>
      </CardTitle>
      <Button type="button" variant="ghost">
        查找命令
      </Button>
      <dialog aria-label="查找命令">
        <form method="dialog" className="stack">
          <Input type="search" aria-label="筛选命令" autoFocus placeholder="输入关键词" />
          <Button value="files" type="submit" variant="ghost">
            列出文件
          </Button>
          <Button value="history" type="submit" variant="ghost">
            显示历史
          </Button>
          <span hidden>没有匹配的命令</span>
          <Button value="" type="submit" variant="ghost">
            关闭
          </Button>
        </form>
      </dialog>
      <output />
    </motion.section>
  )
}
