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
    data-component="tabs"
    :initial="reduce ? false : { opacity: 0, y: 3 }"
    :animate="{ opacity: 1, y: 0 }"
    :transition="{ duration: 0.16 }"
  >
    <CardTitle><h2>标签页</h2></CardTitle>
    <div class="segment" role="tablist" aria-label="工作区">
      <Button
        role="tab"
        aria-selected="true"
        id="overview"
        aria-controls="first"
        type="button"
        variant="ghost"
      >
        概览
      </Button>
      <Button
        role="tab"
        aria-selected="false"
        id="record"
        aria-controls="second"
        tabindex="-1"
        type="button"
        variant="ghost"
      >
        历史
      </Button>
    </div>
    <div role="tabpanel" id="first" aria-labelledby="overview">当前有两份报告待核对。</div>
    <div role="tabpanel" id="second" aria-labelledby="record" hidden="">昨天已导出三份报告。</div>
  </motion.section>
</template>
