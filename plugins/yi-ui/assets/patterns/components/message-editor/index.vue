<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { motion, useReducedMotion } from 'motion-v'
import { ensureTips } from '../../../kit/tooltip.js'
import { mount } from './controller.js'
import { CardTitle } from '@/components/ui/card'
import { Textarea } from '@/components/ui/textarea'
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
    data-component="message-editor"
    :initial="reduce ? false : { opacity: 0, y: 3 }"
    :animate="{ opacity: 1, y: 0 }"
    :transition="{ duration: 0.16 }"
  >
    <CardTitle><h2>消息输入器</h2></CardTitle>
    <div class="stack">
      <Textarea rows="2" aria-label="消息内容" placeholder="输入任务，Shift + 回车换行" />
      <div class="row">
        <output>本地演示</output>
        <Button hidden="" type="button" variant="ghost">取消编辑</Button>
        <Button class="primary" disabled="" type="button" variant="ghost">发送</Button>
      </div>
    </div>
  </motion.section>
</template>
