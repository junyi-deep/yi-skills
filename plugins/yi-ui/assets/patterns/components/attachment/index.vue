<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { motion, useReducedMotion } from 'motion-v'
import { ensureTips } from '../../../kit/tooltip.js'
import { mount } from './controller.js'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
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
    data-component="attachment"
    :initial="reduce ? false : { opacity: 0, y: 3 }"
    :animate="{ opacity: 1, y: 0 }"
    :transition="{ duration: 0.16 }"
  >
    <CardTitle><h2>附件预览</h2></CardTitle>
    <div class="stack">
      <Label class="upload">
        <svg class="icon" aria-hidden="true"><use href="#folder" /></svg>
        选择或拖入图片
        <Input
          type="file"
          aria-label="选择本地图片"
          data-tip="从本机选择图片"
          accept="image/png,image/jpeg,image/webp"
        />
      </Label>
      <img hidden="" width="120" alt="所选图片预览" />
      <output>仅在本地预览</output>
      <Button hidden="" type="button" variant="ghost">移除附件</Button>
    </div>
  </motion.section>
</template>
