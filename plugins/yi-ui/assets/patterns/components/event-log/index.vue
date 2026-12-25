<script setup lang="ts">
import { onMounted } from 'vue'
import { motion, useReducedMotion } from 'motion-v'
import { ensureTips } from '../../../kit/tooltip.js'
import { CardTitle } from '@/components/ui/card'
import { Collapsible, CollapsibleTrigger, CollapsibleContent } from '@/components/ui/collapsible'

const reduce = useReducedMotion()
onMounted(ensureTips)
</script>
<template>
  <motion.section
    class="min-w-0 text-card-foreground"
    data-component="event-log"
    :initial="reduce ? false : { opacity: 0, y: 3 }"
    :animate="{ opacity: 1, y: 0 }"
    :transition="{ duration: 0.16 }"
  >
    <CardTitle><h2>事件时间线</h2></CardTitle>
    <Collapsible>
      <CollapsibleTrigger class="yi-fold" data-tip="展开或收起09:20　完成导入">
        <svg viewBox="0 0 16 16" width="16" height="16" fill="none" aria-hidden="true">
          <path
            d="m6 4 4 4-4 4"
            stroke="currentColor"
            stroke-width="1.6"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>
        09:20　完成导入
      </CollapsibleTrigger>
      <CollapsibleContent class="pl-5 pb-1">导入 12 条对话。</CollapsibleContent>
    </Collapsible>
    <Collapsible>
      <CollapsibleTrigger class="yi-fold" data-tip="展开或收起09:24　待复核">
        <svg viewBox="0 0 16 16" width="16" height="16" fill="none" aria-hidden="true">
          <path
            d="m6 4 4 4-4 4"
            stroke="currentColor"
            stroke-width="1.6"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>
        09:24　待复核
      </CollapsibleTrigger>
      <CollapsibleContent class="pl-5 pb-1">两条记录缺少来源。</CollapsibleContent>
    </Collapsible>
  </motion.section>
</template>
