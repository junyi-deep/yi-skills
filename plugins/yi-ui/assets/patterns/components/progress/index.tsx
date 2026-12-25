'use client'
import { useEffect, useState } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { ensureTips } from '../../../kit/tooltip.js'
import { CardTitle } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { Button } from '@/components/ui/button'

export default function ProgressPattern() {
  const reduce = useReducedMotion()
  useEffect(ensureTips, [])

  const [count, setCount] = useState(0)
  const [running, setRunning] = useState(false)
  function toggle() {
    if (count === 8) setCount(0)
    setRunning(!running)
  }
  useEffect(() => {
    if (!running) return
    const timer = window.setTimeout(() => {
      setCount(count + 1)
      if (count === 7) setRunning(false)
    }, 500)
    return () => clearTimeout(timer)
  }, [count, running])
  return (
    <motion.section
      className="min-w-0 text-card-foreground"
      data-component="progress"
      initial={reduce ? false : { opacity: 0, y: 3 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.16 }}
    >
      <CardTitle>
        <h2>任务进度</h2>
      </CardTitle>
      <Progress value={(count / 8) * 100} aria-label="处理进度" />
      <div className="row">
        <output>已完成 {count}/8</output>
        <Button variant="outline" onClick={toggle}>
          {running ? '暂停' : count === 8 ? '重新开始' : count ? '继续' : '开始'}
        </Button>
      </div>
    </motion.section>
  )
}
