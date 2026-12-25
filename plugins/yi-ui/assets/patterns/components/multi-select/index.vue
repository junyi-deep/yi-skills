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
    data-component="multi-select"
    :initial="reduce ? false : { opacity: 0, y: 3 }"
    :animate="{ opacity: 1, y: 0 }"
    :transition="{ duration: 0.16 }"
  >
    <CardTitle><h2>多选筛选</h2></CardTitle>
    <div class="stack">
      <label>
        <input type="checkbox" value="进行中" />
        进行中
      </label>
      <label>
        <input type="checkbox" value="待复核" />
        待复核
      </label>
      <Button type="button" variant="ghost">清除筛选</Button>
    </div>
    <output>全部状态</output>
  </motion.section>
</template>
