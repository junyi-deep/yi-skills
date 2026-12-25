<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { motion, useReducedMotion } from 'motion-v'
import { ensureTips } from '../../../kit/tooltip.js'
import { mount } from './controller.js'
import { Separator } from '@/components/ui/separator'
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
    data-component="split-view"
    :initial="reduce ? false : { opacity: 0, y: 3 }"
    :animate="{ opacity: 1, y: 0 }"
    :transition="{ duration: 0.16 }"
  >
    <CardTitle><h2>可调分栏</h2></CardTitle>
    <div style="display: grid; grid-template-columns: var(--left, 45%) 14px 1fr; align-items: center">
      <span>任务记录</span>
      <Separator
        orientation="vertical"
        :decorative="false"
        tabindex="0"
        aria-label="调整左栏"
        data-tip="拖动或按左右键调整，双击适配"
        role="separator"
        aria-orientation="vertical"
        aria-valuenow="45"
        aria-valuemin="25"
        aria-valuemax="70"
        style="
          height: 80px;
          border-left: 3px solid var(--yi-line);
          cursor: col-resize;
          touch-action: none;
        "
      />
      <span>当前文件</span>
    </div>
    <Button type="button" variant="ghost">适配内容</Button>
  </motion.section>
</template>
