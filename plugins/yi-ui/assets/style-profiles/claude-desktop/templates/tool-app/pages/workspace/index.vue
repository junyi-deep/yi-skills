<script setup lang="ts">
import { onMounted, onBeforeUnmount } from 'vue'
import { motion, useReducedMotion } from 'motion-v'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import Feedback from '../../components/feedback/index.vue'
import OptionMenu from '../../components/option-menu/index.vue'
import { Input } from '@/components/ui/input'
import { mount } from './workspace.js'
import { ensureTips } from '../../components/icon-tooltip/controller.js'
const reduce = useReducedMotion()
let cleanup: void | (() => void)
onMounted(() => {
  ensureTips()
  cleanup = mount()
})
onBeforeUnmount(() => cleanup?.())
</script>
<template>
  <motion.div
    class="yi-page"
    :initial="reduce ? false : { opacity: 0.6 }"
    :animate="{ opacity: 1 }"
    :transition="{ duration: 0.15 }"
  >
    <a class="skip" href="#main">跳到主要内容</a>
    <div class="frame" id="frame">
      <aside class="rail" id="rail" aria-label="工作区导航">
        <a class="brand" href="./">
          <svg class="icon" aria-hidden="true"><use href="#yi-icon-leaf" /></svg>
          <strong>拾页</strong>
        </a>
        <Button type="button" class="new" id="new-chat" variant="ghost">
          <svg class="icon" aria-hidden="true"><use href="#yi-icon-write" /></svg>
          新建会话
        </Button>
        <Button
          type="button"
          class="search"
          id="search"
          data-tip="搜索会话（Ctrl 或 ⌘ + K）"
          variant="ghost"
        >
          <svg class="icon" aria-hidden="true"><use href="#yi-icon-search" /></svg>
          搜索会话
          <kbd aria-hidden="true">Ctrl K</kbd>
        </Button>
        <section class="rail-section" aria-labelledby="projects-title">
          <h2 id="projects-title">项目</h2>
          <Button
            type="button"
            class="item current"
            data-topic="编辑工作台"
            aria-pressed="true"
            variant="ghost"
          >
            <svg class="icon" aria-hidden="true"><use href="#yi-icon-folder" /></svg>
            编辑工作台
          </Button>
          <Button type="button" class="item" data-topic="阅读笔记" aria-pressed="false" variant="ghost">
            <svg class="icon" aria-hidden="true"><use href="#yi-icon-folder" /></svg>
            阅读笔记
          </Button>
        </section>
        <section class="rail-section" aria-labelledby="recent-title">
          <h2 id="recent-title">最近会话</h2>
          <div id="recent" />
        </section>
        <div class="rail-footer">
          <a class="item" href="../components/">
            <svg class="icon" aria-hidden="true"><use href="#yi-icon-grid" /></svg>
            组件预览
          </a>
          <Button
            type="button"
            class="item"
            id="theme"
            aria-pressed="false"
            data-tip="更改颜色主题"
            variant="ghost"
          >
            <svg class="icon" aria-hidden="true"><use href="#yi-icon-moon" /></svg>
            深色主题
          </Button>
        </div>
      </aside>
      <div class="scrim" hidden="" />
      <main id="main" tabindex="-1">
        <header class="topbar">
          <Button
            type="button"
            class="rail-toggle"
            id="rail-toggle"
            aria-controls="rail"
            aria-expanded="true"
            aria-label="侧栏"
            data-tip="切换侧栏"
            variant="ghost"
          >
            <svg class="icon" aria-hidden="true"><use href="#yi-icon-panel" /></svg>
          </Button>
          <span class="crumb" id="crumb">编辑工作台</span>
          <span class="context">本地演示</span>
        </header>
        <div class="workbench">
          <section class="welcome" id="welcome">
            <h1 id="title">
              <svg class="icon" aria-hidden="true"><use href="#yi-icon-leaf" /></svg>
              <span id="topic-title">今天想写点什么？</span>
            </h1>
          </section>
          <div class="messages" id="messages" aria-label="会话消息" aria-live="polite" />
          <form class="composer" id="composer">
            <label for="prompt" class="sr-only">输入消息</label>
            <Textarea id="prompt" placeholder="写下你想处理的任务…" rows="2" />
            <div class="composer-bar">
              <Button
                type="button"
                class="mode"
                id="mode-trigger"
                aria-haspopup="menu"
                aria-expanded="false"
                aria-controls="mode-menu"
                data-tip="切换回复方式"
                variant="ghost"
              >
                <svg class="icon" aria-hidden="true"><use href="#yi-icon-sliders" /></svg>
                <span id="mode-label">均衡</span>
                <span class="chevron" aria-hidden="true" />
              </Button>
              <div class="composer-actions">
                <Feedback id="feedback" />
                <Button
                  type="submit"
                  class="send"
                  id="send"
                  aria-label="发送"
                  data-tip="发送"
                  disabled=""
                  variant="ghost"
                >
                  <svg class="icon" aria-hidden="true"><use href="#yi-icon-arrow" /></svg>
                </Button>
              </div>
            </div>
          </form>
          <div class="prompts" id="prompts" aria-label="示例任务">
            <Button type="button" variant="ghost">
              <svg class="icon" aria-hidden="true"><use href="#yi-icon-list" /></svg>
              梳理今天的工作
            </Button>
            <Button type="button" variant="ghost">
              <svg class="icon" aria-hidden="true"><use href="#yi-icon-book" /></svg>
              整理一份阅读笔记
            </Button>
            <Button type="button" variant="ghost">
              <svg class="icon" aria-hidden="true"><use href="#yi-icon-folder" /></svg>
              为项目列出下一步
            </Button>
          </div>
        </div>
      </main>
    </div>
    <OptionMenu />
    <dialog id="search-dialog" aria-labelledby="search-heading">
      <div class="dialog-head">
        <h2 id="search-heading">搜索会话</h2>
        <form method="dialog">
          <Button class="mode" aria-label="关闭" type="submit" variant="ghost">
            <svg class="icon" aria-hidden="true"><use href="#yi-icon-close" /></svg>
          </Button>
        </form>
      </div>
      <label class="sr-only" for="search-input">会话关键字</label>
      <div class="search-field">
        <Input id="search-input" type="search" placeholder="搜索会话或消息…" autofocus="" />
        <Button type="button" class="clear-search" aria-label="清空搜索" variant="ghost">
          <svg class="icon" aria-hidden="true"><use href="#yi-icon-close" /></svg>
        </Button>
      </div>
      <div id="search-results" class="results" />
    </dialog>
  </motion.div>
</template>
