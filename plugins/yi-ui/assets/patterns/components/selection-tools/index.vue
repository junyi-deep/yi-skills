<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { motion, useReducedMotion } from 'motion-v'
import { ensureTips } from '../../../kit/tooltip.js'
import { mount } from './controller.js'
import { CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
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
    data-component="selection-tools"
    :initial="reduce ? false : { opacity: 0, y: 3 }"
    :animate="{ opacity: 1, y: 0 }"
    :transition="{ duration: 0.16 }"
  >
    <CardTitle><h2>浮动工具栏</h2></CardTitle>
    <div class="stack">
      <label>
        <input type="checkbox" />
        需求分析
      </label>
      <label>
        <input type="checkbox" />
        方案验证
      </label>
      <div
        class="row"
        hidden=""
        style="
          position: sticky;
          bottom: 4px;
          background: var(--yi-panel);
          box-shadow: var(--yi-shadow-float);
          padding: 8px;
        "
      >
        <output />
        <Button type="button" variant="ghost">清除选择</Button>
      </div>
    </div>
  </motion.section>
</template>
