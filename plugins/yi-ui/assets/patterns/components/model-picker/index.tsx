'use client'
import { useEffect, useRef } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { ensureTips } from '../../../kit/tooltip.js'
import { mount } from './controller.js'
import { CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
export default function ModelPickerPattern() {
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
      data-component="model-picker"
      initial={reduce ? false : { opacity: 0, y: 3 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.16 }}
    >
      <CardTitle>
        <h2>模型选择</h2>
      </CardTitle>
      <div className="stack">
        <div className="model-input">
          <svg className="icon" aria-hidden="true">
            <use href="#search" />
          </svg>
          <Input
            type="text"
            inputMode="search"
            aria-label="查找模型"
            role="combobox"
            aria-expanded="false"
            aria-controls="models"
            aria-autocomplete="list"
            defaultValue="通用 · 标准"
          />
        </div>
        <div id="models" role="listbox" aria-label="可选模型" hidden />
      </div>
      <output>当前使用通用 · 标准</output>
    </motion.section>
  )
}
