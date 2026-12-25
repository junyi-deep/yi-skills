'use client'
import { useEffect, useRef } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { ensureTips } from '../../../kit/tooltip.js'
import { mount } from './controller.js'
import { CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
export default function BreadcrumbPattern() {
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
      data-component="breadcrumb"
      initial={reduce ? false : { opacity: 0, y: 3 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.16 }}
    >
      <CardTitle>
        <h2>面包屑</h2>
      </CardTitle>
      <nav aria-label="项目层级">
        <Button type="button" variant="ghost">
          所有项目
        </Button>{' '}
        /{' '}
        <Button type="button" variant="ghost">
          前端
        </Button>{' '}
        / <span aria-current="page">菜单</span>
      </nav>
      <output>正在查看菜单</output>
    </motion.section>
  )
}
