<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { motion, useReducedMotion } from 'motion-v'
import { ensureTips } from '../../../kit/tooltip.js'
import { CardTitle } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { Checkbox } from '@/components/ui/checkbox'
import { Button } from '@/components/ui/button'

const reduce = useReducedMotion()
onMounted(ensureTips)

const selected = ref<string[]>([])
const root = ref<HTMLDivElement>()
function toggle(value: string, checked: boolean) {
  selected.value = checked ? [...selected.value, value] : selected.value.filter((v) => v !== value)
}
function clear() {
  selected.value = []
  root.value?.querySelector<HTMLElement>('[role=checkbox]')?.focus()
}
</script>
<template>
  <motion.section
    class="min-w-0 text-card-foreground"
    data-component="selection-tools"
    :initial="reduce ? false : { opacity: 0, y: 3 }"
    :animate="{ opacity: 1, y: 0 }"
    :transition="{ duration: 0.16 }"
  >
    <CardTitle><h2>浮动工具栏</h2></CardTitle>
    <div class="stack" ref="root" @keydown.esc="clear">
      <Label class="inline-flex min-h-8 cursor-pointer items-center gap-2">
        <Checkbox
          aria-label="需求分析"
          data-tip="切换需求分析"
          :model-value="selected.includes('需求分析')"
          @update:model-value="(state) => toggle('需求分析', state === true)"
        />
        需求分析
      </Label>
      <Label class="inline-flex min-h-8 cursor-pointer items-center gap-2">
        <Checkbox
          aria-label="方案验证"
          data-tip="切换方案验证"
          :model-value="selected.includes('方案验证')"
          @update:model-value="(state) => toggle('方案验证', state === true)"
        />
        方案验证
      </Label>
      <motion.div
        class="row sticky bottom-1 rounded-lg border border-border bg-card p-2 shadow-md"
        v-if="selected.length"
        :initial="reduce ? false : { opacity: 0, y: 4 }"
        :animate="{ opacity: 1, y: 0 }"
      >
        <output>已选 {{ selected.length }} 项</output>
        <Button variant="outline" @click="clear">清除选择</Button>
      </motion.div>
    </div>
  </motion.section>
</template>
