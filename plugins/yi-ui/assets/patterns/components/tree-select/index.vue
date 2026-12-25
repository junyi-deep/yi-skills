<script setup lang="ts">
import { onMounted } from 'vue'
import { motion, useReducedMotion } from 'motion-v'
import { ensureTips } from '../../../kit/tooltip.js'
import { CardTitle } from '@/components/ui/card'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Collapsible, CollapsibleTrigger, CollapsibleContent } from '@/components/ui/collapsible'
import { Label } from '@/components/ui/label'

const reduce = useReducedMotion()
onMounted(ensureTips)
</script>
<template>
  <motion.section
    class="min-w-0 text-card-foreground"
    data-component="tree-select"
    :initial="reduce ? false : { opacity: 0, y: 3 }"
    :animate="{ opacity: 1, y: 0 }"
    :transition="{ duration: 0.16 }"
  >
    <CardTitle><h2>树形选择</h2></CardTitle>
    <RadioGroup default-value="前端" aria-label="选择工作空间">
      <Collapsible default-open>
        <CollapsibleTrigger class="yi-fold" data-tip="展开或收起工作空间">
          <svg viewBox="0 0 16 16" width="16" height="16" fill="none" aria-hidden="true">
            <path
              d="m6 4 4 4-4 4"
              stroke="currentColor"
              stroke-width="1.6"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
          </svg>
          工作空间
        </CollapsibleTrigger>
        <CollapsibleContent class="pl-5 pb-1">
          <Collapsible default-open>
            <CollapsibleTrigger class="yi-fold" data-tip="展开或收起工程组">
              <svg viewBox="0 0 16 16" width="16" height="16" fill="none" aria-hidden="true">
                <path
                  d="m6 4 4 4-4 4"
                  stroke="currentColor"
                  stroke-width="1.6"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                />
              </svg>
              工程组
            </CollapsibleTrigger>
            <CollapsibleContent class="pl-5 pb-1">
              <Label class="flex min-h-8 cursor-pointer items-center gap-2">
                <RadioGroupItem value="前端" aria-label="前端" data-tip="切换到前端" />
                前端
              </Label>
              <Label class="flex min-h-8 cursor-pointer items-center gap-2">
                <RadioGroupItem value="后端" aria-label="后端" data-tip="切换到后端" />
                后端
              </Label>
            </CollapsibleContent>
          </Collapsible>
          <Label class="flex min-h-8 cursor-pointer items-center gap-2">
            <RadioGroupItem value="设计组" aria-label="设计组" data-tip="切换到设计组" />
            设计组
          </Label>
        </CollapsibleContent>
      </Collapsible>
    </RadioGroup>
  </motion.section>
</template>
