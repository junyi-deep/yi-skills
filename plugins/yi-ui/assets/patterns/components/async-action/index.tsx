'use client'
import { useEffect, useState, useRef } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { ensureTips } from '../../../kit/tooltip.js'
import { CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Checkbox } from '@/components/ui/checkbox'

const statuses = {
  idle: { icon: '#yi-icon-sliders', tip: '保存当前参数', info: '' },
  busy: { icon: '#yi-icon-loading', tip: '正在保存，请稍候', info: '正在保存…' },
  error: { icon: '#yi-icon-warning', tip: '保存失败，点击重试', info: '保存失败，请关闭模拟失败后重试' },
  success: { icon: '#yi-icon-check', tip: '已保存，可再次保存当前参数', info: '已保存偏好' },
}
export default function AsyncActionPattern() {
  const reduce = useReducedMotion()
  useEffect(ensureTips, [])

  const [fail, setFail] = useState(false)
  const [status, setStatus] = useState(statuses.idle)
  const timer = useRef<number | undefined>(undefined)
  const busy = status === statuses.busy
  function save() {
    if (busy) return
    setStatus(statuses.busy)
    timer.current = window.setTimeout(() => setStatus(fail ? statuses.error : statuses.success), 850)
  }
  useEffect(() => () => clearTimeout(timer.current), [])
  return (
    <motion.section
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
        <Button
          type="button"
          className="primary"
          data-tip={status.tip}
          onClick={save}
          aria-busy={busy}
          aria-disabled={busy}
        >
          <motion.svg
            className="icon"
            aria-hidden="true"
            animate={{ rotate: busy && !reduce ? 360 : 0 }}
            transition={{
              duration: busy && !reduce ? 0.75 : 0,
              repeat: busy && !reduce ? Infinity : 0,
              ease: 'linear',
            }}
          >
            <use href={status.icon} />
          </motion.svg>
          保存偏好
        </Button>
        <Label className="inline-flex min-h-8 cursor-pointer items-center gap-2">
          <Checkbox
            aria-label="模拟失败"
            data-tip="切换模拟失败"
            checked={fail}
            onCheckedChange={setFail}
          />
          模拟失败
        </Label>
      </div>
      <output>{status.info}</output>
    </motion.section>
  )
}
