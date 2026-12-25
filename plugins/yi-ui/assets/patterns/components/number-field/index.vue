<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { motion, useReducedMotion } from 'motion-v'
import { ensureTips } from '../../../kit/tooltip.js'
import { mount } from './controller.js'
import { Label } from '@/components/ui/label'
import { CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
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
    data-component="number-field"
    :initial="reduce ? false : { opacity: 0, y: 3 }"
    :animate="{ opacity: 1, y: 0 }"
    :transition="{ duration: 0.16 }"
  >
    <CardTitle><h2>数值微调</h2></CardTitle>
    <div class="row">
      <Label
        for="limit"
        data-tip="横向拖动调值，按住 Shift 加速"
        style="cursor: ew-resize; touch-action: pan-y; user-select: none"
      >
        最大轮数
      </Label>
      <Input
        id="limit"
        type="text"
        role="spinbutton"
        aria-label="最大轮数"
        aria-valuenow="24"
        aria-valuemin="1"
        aria-valuemax="120"
        inputmode="numeric"
        default-value="24"
        data-tip="按上下键调值，或横向拖动标签"
      />
      <Button type="button" variant="ghost">恢复默认</Button>
    </div>
  </motion.section>
</template>
