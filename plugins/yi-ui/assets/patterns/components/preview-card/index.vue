<script setup lang="ts">
import { onMounted, ref, watch, onBeforeUnmount } from 'vue'
import { motion, useReducedMotion } from 'motion-v'
import { ensureTips } from '../../../kit/tooltip.js'
import { CardTitle } from '@/components/ui/card'
import { Popover, PopoverTrigger, PopoverContent, PopoverTitle } from '@/components/ui/popover'
import { Button } from '@/components/ui/button'

const reduce = useReducedMotion()
onMounted(ensureTips)

const open = ref(false)
const hover = ref(false)
let timer: number | undefined
function cancel() {
  clearTimeout(timer)
}
function enter(e: PointerEvent) {
  cancel()
  if (e.pointerType === 'mouse' && !open.value)
    timer = window.setTimeout(() => {
      hover.value = true
      open.value = true
    }, 350)
}
function leave() {
  cancel()
  if (hover.value)
    timer = window.setTimeout(() => {
      open.value = false
      hover.value = false
    }, 240)
}
watch(open, (value) => {
  if (!value) {
    hover.value = false
    cancel()
  }
})
onBeforeUnmount(cancel)
</script>
<template>
  <motion.section
    class="min-w-0 text-card-foreground"
    data-component="preview-card"
    :initial="reduce ? false : { opacity: 0, y: 3 }"
    :animate="{ opacity: 1, y: 0 }"
    :transition="{ duration: 0.16 }"
  >
    <CardTitle><h2>悬停预览</h2></CardTitle>
    <Popover v-model:open="open">
      <PopoverTrigger as-child>
        <Button variant="outline" @pointerenter="enter" @pointerleave="leave" @pointerdown="cancel">
          预览更新说明
        </Button>
      </PopoverTrigger>
      <PopoverContent
        @open-auto-focus="
          (event) => {
            if (hover) event.preventDefault()
          }
        "
        @pointerenter="cancel"
        @pointerleave="leave"
        @focusin="hover = false"
        class="max-w-[calc(100vw-1.5rem)]"
      >
        <PopoverTitle>更新说明</PopoverTitle>
        <p>本次更新支持搜索和键盘切换。</p>
        <Button variant="secondary" @click="open = false">收起</Button>
      </PopoverContent>
    </Popover>
  </motion.section>
</template>
