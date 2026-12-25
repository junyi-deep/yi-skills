<script setup lang="ts">
import { onMounted, ref, onBeforeUnmount } from 'vue'
import { motion, useReducedMotion } from 'motion-v'
import { ensureTips } from '../../../kit/tooltip.js'
import { CardTitle } from '@/components/ui/card'
import { Collapsible, CollapsibleTrigger, CollapsibleContent } from '@/components/ui/collapsible'
import { Button } from '@/components/ui/button'

const labels = ['截图超时', '正在截图', '截图完成']
const icons = ['#yi-icon-warning', '#yi-icon-loading', '#yi-icon-check']
const reduce = useReducedMotion()
onMounted(ensureTips)

const state = ref(0)
const status = ref<HTMLSpanElement>()
let timer: number | undefined
function retry(event: MouseEvent) {
  if (state.value !== 0) return
  const button = event.currentTarget
  state.value = 1
  timer = window.setTimeout(() => {
    if (button === document.activeElement) status.value?.focus()
    state.value = 2
  }, 700)
}
onBeforeUnmount(() => clearTimeout(timer))
</script>
<template>
  <motion.section
    class="min-w-0 text-card-foreground"
    data-component="tool-timeline"
    :initial="reduce ? false : { opacity: 0, y: 3 }"
    :animate="{ opacity: 1, y: 0 }"
    :transition="{ duration: 0.16 }"
  >
    <CardTitle><h2>工具调用时间线</h2></CardTitle>
    <ol>
      <li>读取组件　已完成</li>
      <li>
        <Collapsible>
          <CollapsibleTrigger class="yi-fold" data-tip="展开或收起验证导航">
            <svg viewBox="0 0 16 16" width="16" height="16" fill="none" aria-hidden="true">
              <path
                d="m6 4 4 4-4 4"
                stroke="currentColor"
                stroke-width="1.6"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
            </svg>
            验证导航
          </CollapsibleTrigger>
          <CollapsibleContent class="pl-5 pb-1">桌面和触屏验证均通过。</CollapsibleContent>
        </Collapsible>
      </li>
      <li class="flex items-center gap-2">
        <svg class="icon" :class="{ pending: state === 1 }" aria-hidden="true">
          <use :href="icons[state]" />
        </svg>
        <span role="status" ref="status" tabindex="-1">{{ labels[state] }}</span>
        <Button
          v-if="state !== 2"
          :aria-disabled="state === 1"
          aria-label="重新截图"
          data-tip="只重试失败的截图"
          variant="ghost"
          size="icon"
          @click="retry"
        >
          <svg class="icon" aria-hidden="true" viewBox="0 0 24 24">
            <path d="M4 4v6h6M4 10a8 8 0 1 1 1 7" />
          </svg>
        </Button>
      </li>
    </ol>
  </motion.section>
</template>
