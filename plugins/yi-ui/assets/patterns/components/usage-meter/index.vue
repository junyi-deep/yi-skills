<script setup lang="ts">
import { onMounted } from 'vue'
import { motion, useReducedMotion } from 'motion-v'
import { ensureTips } from '../../../kit/tooltip.js'
import { CardTitle } from '@/components/ui/card'
import { Collapsible, CollapsibleTrigger, CollapsibleContent } from '@/components/ui/collapsible'
import { Progress } from '@/components/ui/progress'

const reduce = useReducedMotion()
onMounted(ensureTips)
</script>
<template>
  <motion.section
    class="min-w-0 text-card-foreground"
    data-component="usage-meter"
    :initial="reduce ? false : { opacity: 0, y: 3 }"
    :animate="{ opacity: 1, y: 0 }"
    :transition="{ duration: 0.16 }"
  >
    <CardTitle><h2>上下文用量</h2></CardTitle>
    <Collapsible>
      <CollapsibleTrigger class="yi-fold" data-tip="展开或收起已用 32K / 128K">
        <svg viewBox="0 0 16 16" width="16" height="16" fill="none" aria-hidden="true">
          <path
            d="m6 4 4 4-4 4"
            stroke="currentColor"
            stroke-width="1.6"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>
        已用 32K / 128K
      </CollapsibleTrigger>
      <CollapsibleContent class="pl-5 pb-1">
        <p>对话 16K，工具输出 16K。剩余 96K。</p>
      </CollapsibleContent>
    </Collapsible>
    <Progress :model-value="25" aria-label="已使用的上下文" />
  </motion.section>
</template>
