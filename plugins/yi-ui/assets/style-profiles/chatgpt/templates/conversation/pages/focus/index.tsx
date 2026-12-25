'use client'
import { useEffect } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { Button } from '@/components/ui/button'
import Composer from '../../components/composer/index'
import { mount } from './focus.js'
import { ensureTips } from '../../components/icon-tooltip/controller.js'
export default function ConversationFocus() {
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
      <header className="page-top">
        <a href="../workspace/">
          <svg className="icon" aria-hidden="true">
            <use href="#yi-icon-back" />
          </svg>
          返回工作台
        </a>
        <span className="muted">本地演示</span>
      </header>
      <main className="content">
        <div className="focus-heading">
          <h1>专注输入</h1>
          <Button
            className="quiet"
            type="button"
            aria-label="附件说明"
            data-tip="附件说明"
            popoverTarget="attachment-help"
            variant="ghost"
          >
            <svg className="icon" aria-hidden="true">
              <use href="#yi-icon-book" />
            </svg>
          </Button>
          <div id="attachment-help" popover="auto">
            <p>附件仅记录名称，本地示例回复显示在当前页。</p>
          </div>
        </div>
        <Composer />
        <p id="response" aria-label="示例回复" />
      </main>
    </motion.div>
  )
}
