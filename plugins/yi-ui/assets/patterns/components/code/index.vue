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
    data-component="code"
    :initial="reduce ? false : { opacity: 0, y: 3 }"
    :animate="{ opacity: 1, y: 0 }"
    :transition="{ duration: 0.16 }"
  >
    <CardTitle><h2>代码复制</h2></CardTitle>
    <pre><code>pnpm marketplace:check</code></pre>
    <Button type="button" variant="ghost">复制命令</Button>
    <output />
  </motion.section>
</template>
