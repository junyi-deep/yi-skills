'use client'
import { useEffect, useRef } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { ensureTips } from '../../../kit/tooltip.js'
import { mount } from './controller.js'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
export default function AttachmentPattern() {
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
      data-component="attachment"
      initial={reduce ? false : { opacity: 0, y: 3 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.16 }}
    >
      <CardTitle>
        <h2>附件预览</h2>
      </CardTitle>
      <div className="stack">
        <Label className="upload">
          <svg className="icon" aria-hidden="true">
            <use href="#folder" />
          </svg>
          选择或拖入图片
          <Input
            type="file"
            aria-label="选择本地图片"
            data-tip="从本机选择图片"
            accept="image/png,image/jpeg,image/webp"
          />
        </Label>
        <img hidden width="120" alt="所选图片预览" />
        <output>仅在本地预览</output>
        <Button hidden type="button" variant="ghost">
          移除附件
        </Button>
      </div>
    </motion.section>
  )
}
