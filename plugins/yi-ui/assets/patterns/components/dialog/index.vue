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
    data-component="dialog"
    :initial="reduce ? false : { opacity: 0, y: 3 }"
    :animate="{ opacity: 1, y: 0 }"
    :transition="{ duration: 0.16 }"
  >
    <CardTitle><h2>模态对话框</h2></CardTitle>
    <Button type="button" variant="ghost">查看范围</Button>
    <dialog class="dialog" aria-label="审查范围">
      <form method="dialog" class="stack">
        <h2>审查范围</h2>
        <p>本次只核对当前页面的可见控件。</p>
        <Button type="submit" variant="ghost">关闭</Button>
      </form>
    </dialog>
  </motion.section>
</template>
