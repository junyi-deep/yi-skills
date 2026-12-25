'use client'
import { useEffect, useState } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { ensureTips } from '../../../kit/tooltip.js'
import { CardTitle } from '@/components/ui/card'
import {
  ContextMenu,
  ContextMenuTrigger,
  ContextMenuContent,
  ContextMenuItem,
} from '@/components/ui/context-menu'
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from '@/components/ui/dropdown-menu'
import { Button } from '@/components/ui/button'
const actions = [
  ['查看路径', 'src/main.ts'],
  ['查看类型', 'TypeScript'],
]
export default function ContextMenuPattern() {
  const reduce = useReducedMotion()
  useEffect(ensureTips, [])
  const [choice, setChoice] = useState('')
  return (
    <motion.section
      className="min-w-0 text-card-foreground"
      data-component="context-menu"
      initial={reduce ? false : { opacity: 0, y: 3 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.16 }}
    >
      <CardTitle>
        <h2>上下文菜单</h2>
      </CardTitle>
      <ContextMenu>
        <ContextMenuTrigger className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-muted p-2">
          <span>main.ts</span>
          <DropdownMenu>
            <DropdownMenuTrigger render={<Button variant="outline" />}>文件操作</DropdownMenuTrigger>
            <DropdownMenuContent>
              {actions.map(([title, value]) => (
                <DropdownMenuItem key={title} onClick={() => setChoice(value)}>
                  {title}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </ContextMenuTrigger>
        <ContextMenuContent>
          {actions.map(([title, value]) => (
            <ContextMenuItem key={title} onClick={() => setChoice(value)}>
              {title}
            </ContextMenuItem>
          ))}
        </ContextMenuContent>
      </ContextMenu>
      <output>{choice}</output>
    </motion.section>
  )
}
