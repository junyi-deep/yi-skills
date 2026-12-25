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
    data-component="multi-select"
    :initial="reduce ? false : { opacity: 0, y: 3 }"
    :animate="{ opacity: 1, y: 0 }"
    :transition="{ duration: 0.16 }"
  >
    <CardTitle><h2>多选筛选</h2></CardTitle>
    <div class="stack" ref="root" @keydown.esc="clear">
      <Label class="inline-flex min-h-8 cursor-pointer items-center gap-2">
        <Checkbox
          aria-label="进行中"
          data-tip="切换进行中"
          :model-value="selected.includes('进行中')"
          @update:model-value="(state) => toggle('进行中', state === true)"
        />
        进行中
      </Label>
      <Label class="inline-flex min-h-8 cursor-pointer items-center gap-2">
        <Checkbox
          aria-label="待复核"
          data-tip="切换待复核"
          :model-value="selected.includes('待复核')"
          @update:model-value="(state) => toggle('待复核', state === true)"
        />
        待复核
      </Label>
      <Button variant="outline" @click="clear">清除筛选</Button>
      <output>{{ selected.join('、') || '全部状态' }}</output>
    </div>
  </motion.section>
</template>
