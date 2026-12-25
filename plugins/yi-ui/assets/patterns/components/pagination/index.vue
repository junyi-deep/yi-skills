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
    data-component="pagination"
    :initial="reduce ? false : { opacity: 0, y: 3 }"
    :animate="{ opacity: 1, y: 0 }"
    :transition="{ duration: 0.16 }"
  >
    <CardTitle><h2>分页</h2></CardTitle>
    <nav class="row" aria-label="结果页码">
      <Button type="button" variant="ghost">上一页</Button>
      <select aria-label="当前页">
        <option>第 1 页</option>
        <option>第 2 页</option>
        <option>第 3 页</option>
      </select>
      <Button type="button" variant="ghost">下一页</Button>
    </nav>
    <output />
  </motion.section>
</template>
