'use client'
import { useEffect } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import SiteHeader from '../../components/site-header/index'
import Disclosure from '../../components/disclosure/index'
import { mount } from '../../components/site-header/controller.js'
import { ensureTips } from '../../components/icon-tooltip/controller.js'
export default function WebsiteHome() {
  const reduce = useReducedMotion()
  useEffect(() => {
    ensureTips()
    return mount()
  }, [])
  return (
    <motion.div
      className="yi-page"
      initial={reduce ? false : { opacity: 0.6 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.15 }}
    >
      <SiteHeader current="home" />
      <main>
        <section className="hero">
          <div>
            <h1>
              从评审笔记里
              <br />
              找出待办。
            </h1>
            <p>选中一个项目，写下修改意见。拾页帮你把原稿、批注和交付日期放在一起。</p>
            <a className="primary" href="../../../tool-app/pages/workspace/">
              体验工作区
            </a>
          </div>
          <article className="manuscript">
            <small>编辑手记　/　周四</small>
            <svg viewBox="0 0 120 100" aria-hidden="true">
              <path d="M18 85Q35 67 62 39M37 64Q25 33 92 12Q88 60 37 64ZM42 59L44 42M51 50L71 46M16 89Q34 84 63 89T99 85" />
            </svg>
            <h2>春季刊封面</h2>
            <p>
              <del>再看看第二稿。</del>
            </p>
            <p>
              保留第二稿的留白。把副标题移到书脊旁，<ins>周五前寄出样张</ins>。
            </p>
          </article>
        </section>
        <section className="intro">
          <h2>常见问题</h2>
          <p>工作区使用本地演示数据，输入内容留在当前页面。</p>
          <Disclosure label="可以从哪里开始？">
            <p>打开工作区，选择一个示例任务，或写下自己的材料与目标。</p>
          </Disclosure>
          <Disclosure label="怎样从批注整理出待办？">
            <p>先指出要保留的部分，再写下具体修改、负责人和交付时间。</p>
          </Disclosure>
        </section>
      </main>
      <footer>
        <span>拾页</span>
        <a href="../guide/">阅读入门指南</a>
      </footer>
    </motion.div>
  )
}
