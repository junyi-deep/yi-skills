'use client'
import { useEffect, useRef } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { ensureTips } from '../../../kit/tooltip.js'
import { mount } from './controller.js'
import { Label } from '@/components/ui/label'
import { CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
export default function ShortcutPattern() {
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
      data-component="shortcut"
      initial={reduce ? false : { opacity: 0, y: 3 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.16 }}
    >
      <CardTitle>
        <h2>快捷键录入</h2>
      </CardTitle>
      <Label>
        搜索快捷键 <Input readOnly defaultValue="Ctrl + K" />
      </Label>
    </motion.section>
  )
}
