<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { motion, useReducedMotion } from 'motion-v'
import { ensureTips } from '../../../kit/tooltip.js'
import { CardTitle } from '@/components/ui/card'
import { Collapsible, CollapsibleTrigger, CollapsibleContent } from '@/components/ui/collapsible'
import { Label } from '@/components/ui/label'
import { Checkbox } from '@/components/ui/checkbox'
const wide = typeof window === 'undefined' || !window.matchMedia('(max-width:789px)').matches
const reduce = useReducedMotion()
// 折叠时内容会卸载，勾选状态由任务树持有。
const named = ref(true)
const compact = ref(false)
onMounted(ensureTips)
</script>
<template>
  <motion.section
    class="min-w-0 text-card-foreground"
    data-component="task-tree"
    :initial="reduce ? false : { opacity: 0, y: 3 }"
    :animate="{ opacity: 1, y: 0 }"
    :transition="{ duration: 0.16 }"
  >
    <CardTitle><h2>任务树</h2></CardTitle>
    <Collapsible :default-open="wide">
      <CollapsibleTrigger class="yi-fold" data-tip="展开或收起交互审查">
        <svg viewBox="0 0 16 16" width="16" height="16" fill="none" aria-hidden="true">
          <path
            d="m6 4 4 4-4 4"
            stroke="currentColor"
            stroke-width="1.6"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>
        交互审查
      </CollapsibleTrigger>
      <CollapsibleContent class="pl-5 pb-1">
        <Collapsible default-open>
          <CollapsibleTrigger class="yi-fold" data-tip="展开或收起导航组件">
            <svg viewBox="0 0 16 16" width="16" height="16" fill="none" aria-hidden="true">
              <path
                d="m6 4 4 4-4 4"
                stroke="currentColor"
                stroke-width="1.6"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
            </svg>
            导航组件
          </CollapsibleTrigger>
          <CollapsibleContent class="pl-5 pb-1">
            <Label class="flex min-h-8 cursor-pointer items-center gap-2">
              <Checkbox v-model="named" aria-label="确认可访问名称" data-tip="切换确认可访问名称" />
              确认可访问名称
            </Label>
            <Label class="flex min-h-8 cursor-pointer items-center gap-2">
              <Checkbox v-model="compact" aria-label="验证窄屏菜单" data-tip="切换验证窄屏菜单" />
              验证窄屏菜单
            </Label>
          </CollapsibleContent>
        </Collapsible>
      </CollapsibleContent>
    </Collapsible>
  </motion.section>
</template>
