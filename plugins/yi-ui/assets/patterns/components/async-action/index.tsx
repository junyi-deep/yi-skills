'use client'
import { useEffect, useRef } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { ensureTips } from '../../../kit/tooltip.js'
import { mount } from './controller.js'
import { CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
export default function AsyncActionPattern() {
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
      data-component="async-action"
      initial={reduce ? false : { opacity: 0, y: 3 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.16 }}
    >
      <CardTitle>
        <h2>异步操作</h2>
      </CardTitle>
      <div className="row">
        <Button className="primary" data-tip="保存当前参数" type="button" variant="ghost">
          <svg className="icon" aria-hidden="true">
            <use href="#sliders" />
          </svg>{' '}
          保存偏好
        </Button>
        <label>
          <input type="checkbox" /> 模拟失败
        </label>
      </div>
      <output />
    </motion.section>
  )
}
