'use client'
import { useEffect } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import Status from '../../components/status/index'
import { Button } from '@/components/ui/button'
import { mount } from './settings.js'
import { ensureTips } from '../../components/icon-tooltip/controller.js'
export default function ConversationSettings() {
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
        <span className="muted">织语</span>
      </header>
      <main className="content settings">
        <div className="settings-heading">
          <h1>工作台设置</h1>
          <Status id="status" />
        </div>
        <fieldset>
          <legend>显示</legend>
          <div className="row">
            <span id="theme-label">
              <svg className="icon" aria-hidden="true">
                <use href="#yi-icon-moon" />
              </svg>
              颜色主题
            </span>
            <Button
              id="theme"
              className="choice"
              aria-labelledby="theme-label theme-value"
              popoverTarget="theme-menu"
              data-tip="更改颜色主题"
              type="button"
              variant="ghost"
            >
              <span id="theme-value" />
              <svg className="icon" aria-hidden="true">
                <use href="#yi-icon-down" />
              </svg>
            </Button>
            <div id="theme-menu" role="menu" aria-labelledby="theme-label" popover="auto">
              <Button
                type="button"
                role="menuitemradio"
                data-value="system"
                aria-checked="false"
                variant="ghost"
              >
                <svg className="icon" aria-hidden="true">
                  <use href="#yi-icon-system" />
                </svg>
                跟随系统
                <svg className="icon" aria-hidden="true">
                  <use href="#yi-icon-check" />
                </svg>
              </Button>
              <Button
                type="button"
                role="menuitemradio"
                data-value="light"
                aria-checked="false"
                variant="ghost"
              >
                <svg className="icon" aria-hidden="true">
                  <use href="#yi-icon-sun" />
                </svg>
                浅色
                <svg className="icon" aria-hidden="true">
                  <use href="#yi-icon-check" />
                </svg>
              </Button>
              <Button
                type="button"
                role="menuitemradio"
                data-value="dark"
                aria-checked="false"
                variant="ghost"
              >
                <svg className="icon" aria-hidden="true">
                  <use href="#yi-icon-moon" />
                </svg>
                深色
                <svg className="icon" aria-hidden="true">
                  <use href="#yi-icon-check" />
                </svg>
              </Button>
            </div>
          </div>
          <div className="row">
            <span id="motion-label">
              <svg className="icon" aria-hidden="true">
                <use href="#yi-icon-motion" />
              </svg>
              动效
            </span>
            <Button
              id="motion"
              className="choice"
              aria-labelledby="motion-label motion-value"
              popoverTarget="motion-menu"
              data-tip="更改动效偏好"
              type="button"
              variant="ghost"
            >
              <span id="motion-value" />
              <svg className="icon" aria-hidden="true">
                <use href="#yi-icon-down" />
              </svg>
            </Button>
            <div id="motion-menu" role="menu" aria-labelledby="motion-label" popover="auto">
              <Button
                type="button"
                role="menuitemradio"
                data-value="system"
                aria-checked="false"
                variant="ghost"
              >
                <svg className="icon" aria-hidden="true">
                  <use href="#yi-icon-motion" />
                </svg>
                跟随系统
                <svg className="icon" aria-hidden="true">
                  <use href="#yi-icon-check" />
                </svg>
              </Button>
              <Button
                type="button"
                role="menuitemradio"
                data-value="reduce"
                aria-checked="false"
                variant="ghost"
              >
                <svg className="icon" aria-hidden="true">
                  <use href="#yi-icon-layers" />
                </svg>
                减少动效
                <svg className="icon" aria-hidden="true">
                  <use href="#yi-icon-check" />
                </svg>
              </Button>
            </div>
          </div>
        </fieldset>
        <fieldset>
          <legend>本地数据</legend>
          <div className="row">
            <span>清除后将失去本浏览器的任务和消息。</span>
            <Button type="button" className="quiet bordered" id="clear" variant="ghost">
              清除历史
            </Button>
          </div>
        </fieldset>
      </main>
      <dialog id="confirm" aria-labelledby="confirm-title">
        <h2 id="confirm-title">清除本地演示历史？</h2>
        <p className="muted">当前浏览器中的演示任务及消息将被清除。</p>
        <form method="dialog">
          <Button className="quiet" value="cancel" autoFocus type="submit" variant="ghost">
            取消
          </Button>
          <Button className="quiet bordered" value="clear" type="submit" variant="ghost">
            确认清除
          </Button>
        </form>
      </dialog>
    </motion.div>
  )
}
