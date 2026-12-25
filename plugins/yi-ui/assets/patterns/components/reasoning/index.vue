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
    data-component="reasoning"
    :initial="reduce ? false : { opacity: 0, y: 3 }"
    :animate="{ opacity: 1, y: 0 }"
    :transition="{ duration: 0.16 }"
  >
    <CardTitle><h2>推理摘要</h2></CardTitle>
    <Collapsible>
      <CollapsibleTrigger class="yi-fold" data-tip="展开或收起已核对 3 份材料">
        <svg viewBox="0 0 16 16" width="16" height="16" fill="none" aria-hidden="true">
          <path
            d="m6 4 4 4-4 4"
            stroke="currentColor"
            stroke-width="1.6"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>
        已核对 3 份材料
      </CollapsibleTrigger>
      <CollapsibleContent class="pl-5 pb-1">
        <ol class="list-decimal pl-4">
          <li>读取项目要求</li>
          <li>核对版本差异</li>
          <li>生成变更摘要</li>
        </ol>
      </CollapsibleContent>
    </Collapsible>
  </motion.section>
</template>
