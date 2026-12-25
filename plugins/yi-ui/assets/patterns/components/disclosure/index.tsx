'use client'
import { useEffect } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { ensureTips } from '../../../kit/tooltip.js'
import { CardTitle } from '@/components/ui/card'
export default function DisclosurePattern() {
  const reduce = useReducedMotion()

  useEffect(() => {
    ensureTips()
  }, [])
  return (
    <motion.section
      className="min-w-0 text-card-foreground"
      data-component="disclosure"
      initial={reduce ? false : { opacity: 0, y: 3 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.16 }}
    >
      <CardTitle>
        <h2>折叠说明</h2>
      </CardTitle>
      <details>
        <summary data-tip="查看离线使用说明">支持离线运行吗？</summary>
        <p>在浏览器中打开已生成的单文件预览即可。</p>
      </details>
    </motion.section>
  )
}
