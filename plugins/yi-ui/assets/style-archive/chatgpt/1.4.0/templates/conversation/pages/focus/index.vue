<script setup lang="ts">
import { onMounted, onBeforeUnmount } from 'vue'
import { motion, useReducedMotion } from 'motion-v'
import { Button } from '@/components/ui/button'
import Composer from '../../components/composer/index.vue'
import { mount } from './focus.js'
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
      <span class="muted">本地演示</span>
    </header>
    <main class="content">
      <div class="focus-heading">
        <h1>专注输入</h1>
        <Button
          class="quiet"
          type="button"
          aria-label="附件说明"
          data-tip="附件说明"
          popovertarget="attachment-help"
          variant="ghost"
        >
          <svg class="icon" aria-hidden="true"><use href="#yi-icon-book" /></svg>
        </Button>
        <div id="attachment-help" popover="auto"><p>附件仅记录名称，本地示例回复显示在当前页。</p></div>
      </div>
      <Composer />
      <p id="response" aria-label="示例回复" />
    </main>
  </motion.div>
</template>
