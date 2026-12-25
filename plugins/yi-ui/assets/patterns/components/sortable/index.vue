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
    data-component="sortable"
    :initial="reduce ? false : { opacity: 0, y: 3 }"
    :animate="{ opacity: 1, y: 0 }"
    :transition="{ duration: 0.16 }"
  >
    <CardTitle><h2>拖动排序</h2></CardTitle>
    <div class="stack">
      <div draggable="true" class="row">
        背景
        <Button type="button" variant="ghost">移至末尾</Button>
      </div>
      <div draggable="true" class="row">
        证据
        <Button type="button" variant="ghost">移至末尾</Button>
      </div>
      <div draggable="true" class="row">
        结论
        <Button type="button" variant="ghost">移至末尾</Button>
      </div>
    </div>
    <output />
  </motion.section>
</template>
