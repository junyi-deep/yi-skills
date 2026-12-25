'use client'
import { useEffect, useState } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { ensureTips } from '../../../kit/tooltip.js'
import { CardTitle } from '@/components/ui/card'
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogClose,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

const commands: Record<string, string> = {
  列出文件: '文件：设计说明、产品说明',
  显示历史: '最近一次提交：调整导航',
}
function search(term: string) {
  return Object.keys(commands).filter((text) => {
    let at = 0
    return [...term.trim()].every((char) => {
      const i = text.indexOf(char, at)
      at = i + 1
      return i >= 0
    })
  })
}
export default function CommandPalettePattern() {
  const reduce = useReducedMotion()
  useEffect(ensureTips, [])

  const [open, setOpen] = useState(false)
  const [result, setResult] = useState('')
  const [query, setQuery] = useState('')
  const [index, setIndex] = useState(0)
  const filtered = search(query)
  function show(next: boolean) {
    setOpen(next)
    setQuery('')
    setIndex(0)
  }
  function apply(command: string) {
    setResult(commands[command])
    show(false)
  }

  return (
    <motion.section
      className="min-w-0 text-card-foreground"
      data-component="command-palette"
      initial={reduce ? false : { opacity: 0, y: 3 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.16 }}
    >
      <CardTitle>
        <h2>命令面板</h2>
      </CardTitle>

      <Dialog open={open} onOpenChange={show}>
        <DialogTrigger render={<Button variant="outline" />}>查找命令</DialogTrigger>
        <DialogContent showCloseButton={false}>
          <DialogHeader>
            <DialogTitle>查找命令</DialogTitle>
            <DialogDescription className="sr-only">
              输入关键词，使用上下键选择，按回车执行
            </DialogDescription>
          </DialogHeader>
          <Input
            aria-label="筛选命令"
            autoFocus
            placeholder="输入关键词"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value)
              setIndex(0)
            }}
            onKeyDown={(e) => {
              if (e.nativeEvent.isComposing || !filtered.length) return
              if (e.key === 'Enter') {
                e.preventDefault()
                apply(filtered[index])
              }
              if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
                e.preventDefault()
                setIndex((index + (e.key === 'ArrowDown' ? 1 : -1) + filtered.length) % filtered.length)
              }
            }}
          />
          <div className="grid gap-1">
            {filtered.map((command, i) => (
              <Button
                key={command}
                variant={index === i ? 'secondary' : 'ghost'}
                className="justify-start"
                onClick={() => apply(command)}
              >
                {command}
              </Button>
            ))}
            {!filtered.length && <small>没有匹配的命令</small>}
          </div>
          <DialogFooter>
            <DialogClose render={<Button variant="outline" />}>关闭</DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <output>{result}</output>
    </motion.section>
  )
}
