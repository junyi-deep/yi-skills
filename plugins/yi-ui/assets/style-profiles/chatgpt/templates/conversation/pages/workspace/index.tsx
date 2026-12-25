'use client'
import { useEffect } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { Button } from '@/components/ui/button'
import ModeSwitch from '../../components/mode-switch/index'
import Usage from '../../components/usage/index'
import Composer from '../../components/composer/index'
import ChoiceMenu from '../../components/choice-menu/index'
import { Input } from '@/components/ui/input'
import { mount } from './workspace.js'
import { ensureTips } from '../../components/icon-tooltip/controller.js'
export default function ConversationWorkspace() {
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
      <a href="#main" className="skip">
        跳到主要内容
      </a>
      <div id="shell" className="shell">
        <aside className="sidebar" id="sidebar" aria-label="会话侧栏">
          <div className="brand">
            <svg className="icon" aria-hidden="true">
              <use href="#yi-icon-weave" />
            </svg>
            <strong>织语</strong>
            <small className="muted">本地演示</small>
          </div>
          <Button id="new" type="button" className="new" variant="ghost">
            <svg className="icon" aria-hidden="true">
              <use href="#yi-icon-write" />
            </svg>
            新建任务
          </Button>
          <Button
            id="open-search"
            type="button"
            className="side-link"
            data-tip="搜索历史（Ctrl 或 ⌘ + K）"
            variant="ghost"
          >
            <svg className="icon" aria-hidden="true">
              <use href="#yi-icon-search" />
            </svg>
            搜索历史 <kbd aria-hidden="true">Ctrl K</kbd>
          </Button>
          <section className="recent" aria-labelledby="recent-title">
            <h2 id="recent-title">最近任务</h2>
            <div id="history" />
          </section>
          <nav className="side-footer" aria-label="工作台入口">
            <a href="../focus/">
              <svg className="icon" aria-hidden="true">
                <use href="#yi-icon-focus" />
              </svg>
              专注输入
            </a>
            <a href="../settings/">
              <svg className="icon" aria-hidden="true">
                <use href="#yi-icon-sliders" />
              </svg>
              工作台设置
            </a>
          </nav>
        </aside>
        <div className="scrim" hidden />
        <main id="main" tabIndex={-1}>
          <header className="page-top">
            <Button
              type="button"
              id="toggle-sidebar"
              className="quiet"
              aria-controls="sidebar"
              aria-expanded="true"
              aria-label="侧栏"
              data-tip="切换侧栏"
              variant="ghost"
            >
              <svg className="icon" aria-hidden="true">
                <use href="#yi-icon-panel" />
              </svg>
            </Button>
            <ModeSwitch />
            <Usage />
          </header>
          <div className="work-area" id="work-area">
            <div id="stage" className="stage">
              <section id="start" className="start">
                <h1 id="stage-title">今天想聊什么？</h1>
                <p className="sr-only" id="stage-detail">
                  先问一个问题，或请工作台帮你梳理一段材料。
                </p>
              </section>
              <div id="thread" className="transcript" aria-label="任务消息" />
              <div className="draft">
                <Composer />
                <div id="tasks" className="tasks" aria-label="示例任务" />
              </div>
            </div>
            <aside className="mode-context" id="mode-context" aria-label="任务上下文" hidden>
              <section id="plan" hidden>
                <div className="context-row">
                  <h2>
                    <svg className="icon" aria-hidden="true">
                      <use href="#yi-icon-list" />
                    </svg>
                    任务清单
                  </h2>
                  <span className="plan-count" aria-hidden="true" title="已完成 0 / 3 项">
                    <svg className="icon" aria-hidden="true">
                      <use href="#yi-icon-check" />
                    </svg>
                    <span id="plan-count">0/3</span>
                  </span>
                  <span id="plan-progress" className="sr-only" role="status">
                    已完成 0 / 3 项
                  </span>
                </div>
                <label>
                  <input type="checkbox" />
                  核对材料与目标
                </label>
                <label>
                  <input type="checkbox" />
                  安排执行顺序
                </label>
                <label>
                  <input type="checkbox" />
                  检查交付结果
                </label>
              </section>
              <section id="snippet" hidden>
                <div className="context-row code-context">
                  <h2>
                    <svg className="icon" aria-hidden="true">
                      <use href="#yi-icon-code" />
                    </svg>
                    代码片段
                  </h2>
                  <Button
                    className="choice"
                    id="review"
                    aria-label="代码回复方式"
                    popoverTarget="review-menu"
                    data-tip="选择代码回复方式"
                    type="button"
                    variant="ghost"
                  >
                    <svg className="icon" aria-hidden="true">
                      <use href="#yi-icon-sliders" />
                    </svg>
                    <span id="review-value" />
                    <svg className="icon" aria-hidden="true">
                      <use href="#yi-icon-down" />
                    </svg>
                  </Button>
                  <ChoiceMenu />
                </div>
                <div className="snippet-actions">
                  <details className="snippet-preview">
                    <summary>
                      查看空列表示例
                      <svg className="icon" aria-hidden="true">
                        <use href="#yi-icon-down" />
                      </svg>
                    </summary>
                    <pre>
                      <code>if (items.length === 0) &#123; renderEmptyState(); &#125;</code>
                    </pre>
                  </details>
                  <Button
                    type="button"
                    className="quiet"
                    id="use-snippet"
                    aria-label="加入输入框"
                    data-tip="加入输入框"
                    variant="ghost"
                  >
                    <svg className="icon" aria-hidden="true">
                      <use href="#yi-icon-plus" />
                    </svg>
                  </Button>
                </div>
              </section>
            </aside>
          </div>
        </main>
      </div>
      <dialog id="finder" aria-labelledby="finder-title">
        <header>
          <h2 id="finder-title">搜索历史</h2>
          <form method="dialog">
            <Button className="quiet" aria-label="关闭" data-tip="关闭" type="submit" variant="ghost">
              <svg className="icon" aria-hidden="true">
                <use href="#yi-icon-close" />
              </svg>
            </Button>
          </form>
        </header>
        <label className="sr-only" htmlFor="query">
          搜索任务或消息
        </label>
        <div className="search-field">
          <Input id="query" type="search" placeholder="搜索任务或消息…" autoFocus />
          <Button type="button" className="clear-search" aria-label="清空搜索" variant="ghost">
            <svg className="icon" aria-hidden="true">
              <use href="#yi-icon-close" />
            </svg>
          </Button>
        </div>
        <div id="results" />
      </dialog>
    </motion.div>
  )
}
