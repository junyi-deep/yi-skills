'use client'
import { useState, useEffect } from 'react'
import { motion } from 'motion/react'
import { ArrowUpRight } from 'lucide-react'
import { buttonVariants } from '@/components/ui/button'
import { desk, enter, title, watchAppearance } from '../../site'
import Disclosure from '../../components/disclosure/index'
import SiteHeader from '../../components/site-header/index'
import IconTooltip from '../../components/icon-tooltip/index'
const action = buttonVariants({
  className:
    'mt-6 h-11 gap-2 rounded-xl bg-foreground px-5 text-[15px] text-background hover:bg-foreground/85',
})
export default function Website() {
  const [reduced, setReduced] = useState(true)
  useEffect(() => watchAppearance(setReduced), [])
  return (
    <motion.div
      initial={enter(reduced)}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: reduced ? 0 : 0.18 }}
      className="min-h-dvh bg-background pb-14 text-foreground antialiased"
    >
      <IconTooltip />
      <SiteHeader current="guide" reduced={reduced} />
      <main className="mx-auto max-w-[720px] px-5 py-14 md:py-24">
        <h1 className="font-[family-name:var(--yi-font-heading)] text-[clamp(2rem,5vw,3.3rem)] leading-tight tracking-tight">
          开始整理项目
        </h1>
        <p className="mt-4 mb-9 text-lg leading-8 text-muted-foreground">
          先写下任务背景和期望结果。遇到具体问题时展开对应步骤。
        </p>
        <Disclosure chapter="guide" reduced={reduced} />
        <a href={desk} className={action} data-tip="打开工作区">
          进入工作区
          <ArrowUpRight aria-hidden="true" />
        </a>
      </main>
    </motion.div>
  )
}
