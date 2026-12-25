'use client'
import { useEffect, useState } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { ensureTips } from '../../../kit/tooltip.js'
import { CardTitle } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { Checkbox } from '@/components/ui/checkbox'

export default function TerminalPattern() {
  const reduce = useReducedMotion()
  useEffect(ensureTips, [])
  const [only, setOnly] = useState(false)
  return (
    <motion.section
      className="min-w-0 text-card-foreground"
      data-component="terminal"
      initial={reduce ? false : { opacity: 0, y: 3 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.16 }}
    >
      <CardTitle>
        <h2>终端日志</h2>
      </CardTitle>
      <Label className="inline-flex min-h-8 cursor-pointer items-center gap-2">
        <Checkbox
          aria-label="只看错误"
          data-tip="切换只看错误"
          checked={only}
          onCheckedChange={setOnly}
        />
        只看错误
      </Label>
      <pre>
        {!only && '09:31　开始构建\n09:32　已验证文件\n'}
        <span className="text-destructive">09:33　错误 · 缺少入口文件</span>
      </pre>
    </motion.section>
  )
}
