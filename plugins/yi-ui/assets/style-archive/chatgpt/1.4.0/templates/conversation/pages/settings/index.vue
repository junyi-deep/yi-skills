<script setup lang="ts">
import { onMounted, onBeforeUnmount } from 'vue'
import { motion, useReducedMotion } from 'motion-v'
import Status from '../../components/status/index.vue'
import { Button } from '@/components/ui/button'
import { mount } from './settings.js'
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
    <header class="page-top">
      <a href="../workspace/">
        <svg class="icon" aria-hidden="true"><use href="#yi-icon-back" /></svg>
        返回工作台
      </a>
      <span class="muted">织语</span>
    </header>
    <main class="content settings">
      <div class="settings-heading">
        <h1>工作台设置</h1>
        <Status id="status" />
      </div>
      <fieldset>
        <legend>显示</legend>
        <div class="row">
          <span id="theme-label">
            <svg class="icon" aria-hidden="true"><use href="#yi-icon-moon" /></svg>
            颜色主题
          </span>
          <Button
            id="theme"
            class="choice"
            aria-labelledby="theme-label theme-value"
            popovertarget="theme-menu"
            data-tip="更改颜色主题"
            type="button"
            variant="ghost"
          >
            <span id="theme-value" />
            <svg class="icon" aria-hidden="true"><use href="#yi-icon-down" /></svg>
          </Button>
          <div id="theme-menu" role="menu" aria-labelledby="theme-label" popover="auto">
            <Button
              type="button"
              role="menuitemradio"
              data-value="system"
              aria-checked="false"
              variant="ghost"
            >
              <svg class="icon" aria-hidden="true"><use href="#yi-icon-system" /></svg>
              跟随系统
              <svg class="icon" aria-hidden="true"><use href="#yi-icon-check" /></svg>
            </Button>
            <Button
              type="button"
              role="menuitemradio"
              data-value="light"
              aria-checked="false"
              variant="ghost"
            >
              <svg class="icon" aria-hidden="true"><use href="#yi-icon-sun" /></svg>
              浅色
              <svg class="icon" aria-hidden="true"><use href="#yi-icon-check" /></svg>
            </Button>
            <Button
              type="button"
              role="menuitemradio"
              data-value="dark"
              aria-checked="false"
              variant="ghost"
            >
              <svg class="icon" aria-hidden="true"><use href="#yi-icon-moon" /></svg>
              深色
              <svg class="icon" aria-hidden="true"><use href="#yi-icon-check" /></svg>
            </Button>
          </div>
        </div>
        <div class="row">
          <span id="motion-label">
            <svg class="icon" aria-hidden="true"><use href="#yi-icon-motion" /></svg>
            动效
          </span>
          <Button
            id="motion"
            class="choice"
            aria-labelledby="motion-label motion-value"
            popovertarget="motion-menu"
            data-tip="更改动效偏好"
            type="button"
            variant="ghost"
          >
            <span id="motion-value" />
            <svg class="icon" aria-hidden="true"><use href="#yi-icon-down" /></svg>
          </Button>
          <div id="motion-menu" role="menu" aria-labelledby="motion-label" popover="auto">
            <Button
              type="button"
              role="menuitemradio"
              data-value="system"
              aria-checked="false"
              variant="ghost"
            >
              <svg class="icon" aria-hidden="true"><use href="#yi-icon-motion" /></svg>
              跟随系统
              <svg class="icon" aria-hidden="true"><use href="#yi-icon-check" /></svg>
            </Button>
            <Button
              type="button"
              role="menuitemradio"
              data-value="reduce"
              aria-checked="false"
              variant="ghost"
            >
              <svg class="icon" aria-hidden="true"><use href="#yi-icon-layers" /></svg>
              减少动效
              <svg class="icon" aria-hidden="true"><use href="#yi-icon-check" /></svg>
            </Button>
          </div>
        </div>
      </fieldset>
      <fieldset>
        <legend>本地数据</legend>
        <div class="row">
          <span>清除后将失去本浏览器的任务和消息。</span>
          <Button type="button" class="quiet bordered" id="clear" variant="ghost">清除历史</Button>
        </div>
      </fieldset>
    </main>
    <dialog id="confirm" aria-labelledby="confirm-title">
      <h2 id="confirm-title">清除本地演示历史？</h2>
      <p class="muted">当前浏览器中的演示任务及消息将被清除。</p>
      <form method="dialog">
        <Button class="quiet" value="cancel" autofocus="" type="submit" variant="ghost">取消</Button>
        <Button class="quiet bordered" value="clear" type="submit" variant="ghost">确认清除</Button>
      </form>
    </dialog>
  </motion.div>
</template>
