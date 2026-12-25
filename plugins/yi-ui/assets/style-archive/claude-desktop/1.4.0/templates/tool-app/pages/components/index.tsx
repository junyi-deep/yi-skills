'use client'
import { useEffect } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import Combobox from '../../components/combobox/index'
import Feedback from '../../components/feedback/index'
import { mount } from './playground.js'
import { ensureTips } from '../../components/icon-tooltip/controller.js'
export default function ToolAppComponents() {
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
      <a className="skip" href="#main">
        跳转到主要内容
      </a>
      <div className="shell">
        <aside className="rail" id="rail">
          <a className="brand" href="#main">
            <span aria-hidden="true" className="mark">
              Y
            </span>
            <span>
              yi-ui<small>设计预览</small>
            </span>
          </a>
          <nav aria-label="页面导航">
            <a href="#workspace" aria-current="location">
              <svg className="icon" aria-hidden="true">
                <use href="#yi-icon-panel" />
              </svg>
              工作区
            </a>
            <a href="#foundations">
              <svg className="icon" aria-hidden="true">
                <use href="#yi-icon-layers" />
              </svg>
              设计基础
            </a>
            <a href="#components">
              <svg className="icon" aria-hidden="true">
                <use href="#yi-icon-grid" />
              </svg>
              组件
            </a>
            <a href="#feedback">
              <svg className="icon" aria-hidden="true">
                <use href="#yi-icon-chat" />
              </svg>
              反馈与动效
            </a>
          </nav>
          <div className="rail-footer">
            <a href="#settings">
              <svg className="icon" aria-hidden="true">
                <use href="#yi-icon-sliders" />
              </svg>
              设置
            </a>
            <span>拾页 · 工具界面风格</span>
          </div>
        </aside>
        <div className="content">
          <header className="toolbar">
            <div>
              <Button
                type="button"
                id="mobile-nav"
                className="quiet"
                aria-controls="mobile-dialog"
                aria-label="菜单"
                data-tip="打开导航菜单"
                variant="ghost"
              >
                <svg className="icon" aria-hidden="true">
                  <use href="#yi-icon-panel" />
                </svg>
              </Button>
              <span>
                设计系统{' '}
                <span className="slash" aria-hidden="true">
                  /
                </span>{' '}
                预览
              </span>
            </div>
            <Button
              type="button"
              id="open-commands"
              className="quiet command-trigger"
              aria-label="查找章节"
              data-tip="查找章节（Ctrl 或 ⌘ + K）"
              variant="ghost"
            >
              <svg className="icon" aria-hidden="true">
                <use href="#yi-icon-search" />
              </svg>
              <kbd aria-hidden="true">⌘ K</kbd>
            </Button>
          </header>
          <main id="main" tabIndex={-1}>
            <section id="workspace" aria-labelledby="title">
              <div className="heading">
                <div>
                  <h1 id="title">设计预览</h1>
                  <p>体验受 Claude Desktop 启发的工具界面配色、组件和交互。</p>
                </div>
                <Button
                  type="button"
                  className="quiet"
                  id="theme-toggle"
                  aria-pressed="false"
                  aria-label="深色主题"
                  data-tip="切换浅色和深色主题"
                  variant="ghost"
                >
                  <svg className="icon" aria-hidden="true">
                    <use href="#yi-icon-moon" />
                  </svg>
                </Button>
              </div>
              <div className="surface">
                <form id="workspace-form">
                  <h2>工作区设置</h2>
                  <div className="fields">
                    <label htmlFor="workspace-name">工作区名称</label>
                    <Input
                      id="workspace-name"
                      required
                      defaultValue="研究工作区"
                      maxLength={50}
                      pattern=".*\S.*"
                    />
                    <label htmlFor="layout">默认布局</label>
                    <Combobox />
                    <p id="layout-error" className="error" hidden>
                      请从列表中选择一种布局。
                    </p>
                  </div>
                  <details id="advanced">
                    <summary>高级设置</summary>
                    <label className="check">
                      <input type="checkbox" id="restore-view" defaultChecked /> 打开时恢复上次视图
                    </label>
                  </details>
                  <div className="form-actions">
                    <Button type="submit" className="primary" variant="ghost">
                      保存工作区
                    </Button>
                    <Button type="button" className="quiet" id="reset-open" variant="ghost">
                      重置
                    </Button>
                    <Feedback id="save-status" />
                  </div>
                </form>
                <aside className="preview" aria-labelledby="preview-heading">
                  <div className="preview-heading">
                    <h3 id="preview-heading">布局预览</h3>
                    <Button
                      type="button"
                      className="quiet small"
                      popoverTarget="layout-help"
                      aria-label="布局说明"
                      data-tip="布局说明"
                      variant="ghost"
                    >
                      <svg className="icon" aria-hidden="true">
                        <use href="#yi-icon-info" />
                      </svg>
                    </Button>
                  </div>
                  <div id="layout-help" popover="auto">
                    <p id="help-text">对话和输入框沿同一阅读轴排列。</p>
                    <Button
                      type="button"
                      className="quiet small"
                      popoverTarget="layout-help"
                      popoverTargetAction="hide"
                      variant="ghost"
                    >
                      关闭
                    </Button>
                  </div>
                  <div className="diagram" id="diagram" data-layout="conversation" aria-hidden="true">
                    <div className="mini-rail">
                      <i />
                      <i />
                      <i />
                    </div>
                    <div className="mini-main">
                      <div className="mini-title" />
                      <div className="mini-box">
                        <i />
                        <i />
                        <i />
                      </div>
                      <div className="mini-input" />
                    </div>
                    <div className="mini-detail">
                      <i />
                      <i />
                      <i />
                    </div>
                  </div>
                  <p id="layout-summary" className="muted">
                    对话 · 消息与输入框
                  </p>
                </aside>
              </div>
            </section>

            <section className="gallery" id="foundations" aria-labelledby="foundations-heading">
              <h2 id="foundations-heading">设计基础</h2>
              <div id="palette" className="palette" aria-label="调色板" />
              <div className="foundation-grid">
                <div>
                  <h3>排版</h3>
                  <p className="specimen">让思路更清晰的工作区。</p>
                  <p className="muted">
                    欢迎语、长回复和编辑样张使用 Georgia 或宋体，工具正文使用系统无衬线。
                  </p>
                </div>
                <div>
                  <h3>间距</h3>
                  <div id="spacing" className="spacing" />
                </div>
              </div>
            </section>

            <section className="gallery" id="components" aria-labelledby="components-heading">
              <h2 id="components-heading">组件</h2>
              <div className="sample-row">
                <div>
                  <h3>按钮</h3>
                  <div className="examples">
                    <Button type="button" className="primary sample-button" variant="ghost">
                      主要操作
                    </Button>
                    <Button type="button" className="quiet sample-button" variant="ghost">
                      次要操作
                    </Button>
                    <Button type="button" className="quiet" disabled variant="ghost">
                      已禁用
                    </Button>
                  </div>
                </div>
                <div>
                  <h3>输入框</h3>
                  <label htmlFor="example-input">工作区网址</label>
                  <Input
                    id="example-input"
                    type="url"
                    aria-invalid="true"
                    aria-describedby="example-error"
                    defaultValue="workspace"
                  />
                  <p className="error" id="example-error">
                    请输入以 https:// 开头的完整网址。
                  </p>
                </div>
              </div>
            </section>

            <section className="gallery" id="feedback" aria-labelledby="feedback-heading">
              <h2 id="feedback-heading">反馈与动效</h2>
              <div className="sample-row">
                <div>
                  <h3>请求状态</h3>
                  <div className="examples">
                    <Button type="button" id="simulate" className="primary" variant="ghost">
                      发起请求
                    </Button>
                    <Feedback id="request-status" />
                  </div>
                  <details className="request-options">
                    <summary>请求测试选项</summary>
                    <Button type="button" id="simulate-error" className="quiet" variant="ghost">
                      模拟失败
                    </Button>
                  </details>
                </div>
                <div>
                  <h3>动效示例</h3>
                  <Button
                    type="button"
                    id="motion-demo"
                    aria-expanded="false"
                    aria-controls="motion-panel"
                    className="quiet"
                    variant="ghost"
                  >
                    显示活动
                  </Button>
                  <p id="motion-panel" className="motion-panel" hidden>
                    研究工作区已就绪。
                  </p>
                </div>
              </div>
            </section>

            <section className="gallery" id="settings" aria-labelledby="settings-heading">
              <h2 id="settings-heading">预览设置</h2>
              <div className="settings-row">
                <span id="theme-label">颜色主题</span>
                <div className="choices" role="radiogroup" aria-labelledby="theme-label" id="theme">
                  <label>
                    <input type="radio" name="theme" value="system" />
                    <span>跟随系统</span>
                  </label>
                  <label>
                    <input type="radio" name="theme" value="light" />
                    <span>浅色</span>
                  </label>
                  <label>
                    <input type="radio" name="theme" value="dark" />
                    <span>深色</span>
                  </label>
                </div>
              </div>
              <div className="settings-row">
                <span id="motion-label">动效</span>
                <div className="choices" role="radiogroup" aria-labelledby="motion-label" id="motion">
                  <label>
                    <input type="radio" name="motion" value="system" />
                    <span>跟随系统</span>
                  </label>
                  <label>
                    <input type="radio" name="motion" value="reduce" />
                    <span>减少动效</span>
                  </label>
                </div>
              </div>
            </section>
          </main>
        </div>
      </div>
      <dialog id="mobile-dialog" aria-labelledby="mobile-heading">
        <h2 id="mobile-heading">章节</h2>
        <nav id="mobile-links" aria-label="移动端导航" />
        <form method="dialog">
          <Button className="quiet" type="submit" variant="ghost">
            关闭
          </Button>
        </form>
      </dialog>
      <dialog id="reset-dialog" aria-labelledby="reset-heading">
        <h2 id="reset-heading">重置工作区设置？</h2>
        <p>示例工作区将恢复默认名称和布局。</p>
        <form method="dialog" className="examples">
          <Button className="quiet" value="cancel" autoFocus type="submit" variant="ghost">
            取消
          </Button>
          <Button className="primary" value="reset" type="submit" variant="ghost">
            确认重置
          </Button>
        </form>
      </dialog>
      <dialog id="command-dialog" aria-labelledby="command-heading">
        <h2 id="command-heading">查找章节</h2>
        <label htmlFor="command-search" className="sr-only">
          搜索章节
        </label>
        <div className="search-field">
          <Input id="command-search" type="search" placeholder="搜索章节" autoFocus />
          <Button type="button" className="clear-search" aria-label="清空搜索" variant="ghost">
            <svg className="icon" aria-hidden="true">
              <use href="#yi-icon-close" />
            </svg>
          </Button>
        </div>
        <nav id="command-results" aria-label="搜索结果" />
        <form method="dialog">
          <Button className="quiet" type="submit" variant="ghost">
            关闭
          </Button>
        </form>
      </dialog>
      <div id="toast-region" role="status" aria-live="polite">
        <p id="toast" hidden />
      </div>
    </motion.div>
  )
}
