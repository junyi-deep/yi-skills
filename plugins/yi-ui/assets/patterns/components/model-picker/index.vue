<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { motion, useReducedMotion } from 'motion-v'
import { ensureTips } from '../../../kit/tooltip.js'
import { mount } from './controller.js'
import { CardTitle } from '@/components/ui/card'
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
    data-component="model-picker"
    :initial="reduce ? false : { opacity: 0, y: 3 }"
    :animate="{ opacity: 1, y: 0 }"
    :transition="{ duration: 0.16 }"
  >
    <CardTitle><h2>模型选择</h2></CardTitle>
    <div class="stack">
      <div class="model-input">
        <svg class="icon" aria-hidden="true"><use href="#search" /></svg>
        <Input
          type="text"
          inputmode="search"
          aria-label="查找模型"
          role="combobox"
          aria-expanded="false"
          aria-controls="models"
          aria-autocomplete="list"
          default-value="通用 · 标准"
        />
      </div>
      <div id="models" role="listbox" aria-label="可选模型" hidden="" />
    </div>
    <output>当前使用通用 · 标准</output>
  </motion.section>
</template>
