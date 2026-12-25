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
      <SiteHeader current="home" reduced={reduced} />
      <main className="mx-auto max-w-[1160px] px-5 md:px-10">
        <section className="grid items-center gap-12 border-b border-border py-12 md:grid-cols-[1.15fr_1fr] md:py-24">
          <div>
            <h1 className={title}>
              从评审笔记里
              <br />
              找出待办。
            </h1>
            <p className="mt-5 max-w-md text-[17px] leading-8 text-muted-foreground">
              选中一个项目，写下修改意见。拾页帮你把原稿、批注和交付日期放在一起。
            </p>
            <a href={desk} className={action} data-tip="进入本地演示工作区">
              体验工作区
              <ArrowUpRight className="size-4" aria-hidden="true" />
            </a>
          </div>
          <motion.article
            whileHover={reduced ? {} : { rotate: -1, y: -3 }}
            transition={{ duration: reduced ? 0 : 0.2 }}
            className="rounded-2xl bg-muted p-7 sm:p-10"
          >
            <small className="font-mono tracking-wide text-muted-foreground">编辑手记　/　周四</small>
            <svg
              className="mx-auto my-4 h-36 w-44 fill-none stroke-primary"
              strokeWidth="1.6"
              strokeLinecap="round"
              viewBox="0 0 120 100"
              aria-hidden="true"
            >
              <motion.path
                initial={reduced ? false : { pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: reduced ? 0 : 0.7 }}
                d="M18 85Q35 67 62 39M37 64Q25 33 92 12Q88 60 37 64ZM42 59L44 42M51 50L71 46M16 89Q34 84 63 89T99 85"
              />
            </svg>
            <h2 className="font-[family-name:var(--yi-font-heading)] text-3xl">春季刊封面</h2>
            <p className="mt-4 text-muted-foreground">
              <del>再看看第二稿。</del>
            </p>
            <p className="mt-2 leading-7">
              保留第二稿的留白。把副标题移到书脊旁，
              <ins className="text-primary underline-offset-4">周五前寄出样张</ins>。
            </p>
          </motion.article>
        </section>
        <section className="mx-auto max-w-2xl pt-14">
          <h2 className="font-[family-name:var(--yi-font-heading)] text-3xl">常见问题</h2>
          <p className="my-5 text-muted-foreground">工作区使用本地演示数据，输入内容留在当前页面。</p>
          <Disclosure chapter="home" reduced={reduced} />
          <a href="../guide/" className={action} data-tip="阅读入门指南">
            阅读入门指南
            <ArrowUpRight aria-hidden="true" />
          </a>
        </section>
      </main>
    </motion.div>
  )
}
