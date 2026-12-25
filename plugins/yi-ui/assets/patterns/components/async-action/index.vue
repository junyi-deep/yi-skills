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
    data-component="async-action"
    :initial="reduce ? false : { opacity: 0, y: 3 }"
    :animate="{ opacity: 1, y: 0 }"
    :transition="{ duration: 0.16 }"
  >
    <CardTitle><h2>异步操作</h2></CardTitle>
    <div class="row">
      <Button class="primary" data-tip="保存当前参数" type="button" variant="ghost">
        <svg class="icon" aria-hidden="true"><use href="#sliders" /></svg>
        保存偏好
      </Button>
      <label>
        <input type="checkbox" />
        模拟失败
      </label>
    </div>
    <output />
  </motion.section>
</template>
