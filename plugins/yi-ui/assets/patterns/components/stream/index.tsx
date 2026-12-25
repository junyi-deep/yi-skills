'use client'
import { useEffect, useRef } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { ensureTips } from '../../../kit/tooltip.js'
import { mount } from './controller.js'
import { CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
export default function StreamPattern() {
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
      data-component="stream"
      initial={reduce ? false : { opacity: 0, y: 3 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.16 }}
    >
      <CardTitle>
        <h2>自动跟随</h2>
      </CardTitle>
      <div className="stack">
        <div tabIndex={0} className="scroll" aria-label="消息记录" />
        <div className="row">
          <Button type="button" variant="ghost">
            追加回复
          </Button>
          <Button hidden type="button" variant="ghost">
            跳到最新
          </Button>
        </div>
      </div>
    </motion.section>
  )
}
