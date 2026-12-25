'use client'
import { useEffect, useRef } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { ensureTips } from '../../../kit/tooltip.js'
import { mount } from './controller.js'
import { CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
export default function ConfirmDeletePattern() {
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
      data-component="confirm-delete"
      initial={reduce ? false : { opacity: 0, y: 3 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.16 }}
    >
      <CardTitle>
        <h2>原位二次确认</h2>
      </CardTitle>
      <div className="row">
        <span>评审草稿</span>
        <Button
          className="danger"
          aria-label="删除评审草稿"
          data-tip="删除评审草稿"
          type="button"
          variant="ghost"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
          >
            <path d="M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7" />
          </svg>
          <svg {...{ hidden: true }} aria-hidden="true" viewBox="0 0 24 24">
            <circle cx="12" cy="12" r="11" fill="currentColor" />
            <path d="m7 12 3 3 7-7" fill="none" stroke="var(--yi-panel)" strokeWidth="2" />
          </svg>
        </Button>
        <Button hidden type="button" variant="ghost">
          恢复
        </Button>
      </div>
      <output />
    </motion.section>
  )
}
