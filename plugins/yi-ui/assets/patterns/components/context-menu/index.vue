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
    data-component="context-menu"
    :initial="reduce ? false : { opacity: 0, y: 3 }"
    :animate="{ opacity: 1, y: 0 }"
    :transition="{ duration: 0.16 }"
  >
    <CardTitle><h2>上下文菜单</h2></CardTitle>
    <Button popovertarget="actions" type="button" variant="ghost">文件操作</Button>
    <div id="actions" popover="auto">
      <div class="stack">
        <Button type="button" variant="ghost">查看路径</Button>
        <Button type="button" variant="ghost">查看类型</Button>
      </div>
    </div>
    <output />
  </motion.section>
</template>
