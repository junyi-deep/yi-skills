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
    data-component="json-tree"
    :initial="reduce ? false : { opacity: 0, y: 3 }"
    :animate="{ opacity: 1, y: 0 }"
    :transition="{ duration: 0.16 }"
  >
    <CardTitle><h2>JSON 查看器</h2></CardTitle>
    <Collapsible default-open>
      <CollapsibleTrigger class="yi-fold" data-tip="展开或收起任务对象">
        <svg viewBox="0 0 16 16" width="16" height="16" fill="none" aria-hidden="true">
          <path
            d="m6 4 4 4-4 4"
            stroke="currentColor"
            stroke-width="1.6"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>
        任务对象
      </CollapsibleTrigger>
      <CollapsibleContent class="pl-5 pb-1">
        <pre>"state": "ready"</pre>
        <Collapsible>
          <CollapsibleTrigger class="yi-fold" data-tip="展开或收起steps [2]">
            <svg viewBox="0 0 16 16" width="16" height="16" fill="none" aria-hidden="true">
              <path
                d="m6 4 4 4-4 4"
                stroke="currentColor"
                stroke-width="1.6"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
            </svg>
            steps [2]
          </CollapsibleTrigger>
          <CollapsibleContent class="pl-5 pb-1"><pre>["读取", "核对"]</pre></CollapsibleContent>
        </Collapsible>
      </CollapsibleContent>
    </Collapsible>
  </motion.section>
</template>
