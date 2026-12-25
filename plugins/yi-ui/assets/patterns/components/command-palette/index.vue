<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { motion, useReducedMotion } from 'motion-v'
import { ensureTips } from '../../../kit/tooltip.js'
import { mount } from './controller.js'
import { CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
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
    data-component="command-palette"
    :initial="reduce ? false : { opacity: 0, y: 3 }"
    :animate="{ opacity: 1, y: 0 }"
    :transition="{ duration: 0.16 }"
  >
    <CardTitle><h2>命令面板</h2></CardTitle>
    <Button type="button" variant="ghost">查找命令</Button>
    <dialog aria-label="查找命令">
      <form method="dialog" class="stack">
        <Input type="search" aria-label="筛选命令" autofocus="" placeholder="输入关键词" />
        <Button value="files" type="submit" variant="ghost">列出文件</Button>
        <Button value="history" type="submit" variant="ghost">显示历史</Button>
        <span hidden="">没有匹配的命令</span>
        <Button value="" type="submit" variant="ghost">关闭</Button>
      </form>
    </dialog>
    <output />
  </motion.section>
</template>
