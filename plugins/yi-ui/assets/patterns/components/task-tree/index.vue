<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { motion, useReducedMotion } from 'motion-v'
import { ensureTips } from '../../../kit/tooltip.js'
import { mount } from './controller.js'
import { CardTitle } from '@/components/ui/card'
const reduce = useReducedMotion()
const root = ref()
let cleanup: void | (() => void)
onMounted(() => {
  ensureTips()
  cleanup = mount(root.value.$el)
})
onBeforeUnmount(() => cleanup?.())
</script>
<template>
  <motion.section
    ref="root"
    class="min-w-0 text-card-foreground"
    data-component="task-tree"
    :initial="reduce ? false : { opacity: 0, y: 3 }"
    :animate="{ opacity: 1, y: 0 }"
    :transition="{ duration: 0.16 }"
  >
    <CardTitle><h2>任务树</h2></CardTitle>
    <details open>
      <summary>交互审查</summary>
      <details open>
        <summary>导航组件</summary>
        <div class="stack">
          <label>
            <input type="checkbox" checked />
            确认可访问名称
          </label>
          <label>
            <input type="checkbox" />
            验证窄屏菜单
          </label>
        </div>
      </details>
    </details>
  </motion.section>
</template>
