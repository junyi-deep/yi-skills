<script setup lang="ts">
import { onMounted, ref, computed } from 'vue'
import { motion, useReducedMotion } from 'motion-v'
import { ensureTips } from '../../../kit/tooltip.js'
import { CardTitle } from '@/components/ui/card'
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select'

const categories: Record<string, string[]> = { 模型: ['通用', '推理'], 工具: ['搜索', '文件'] }
const groups = Object.keys(categories)
const reduce = useReducedMotion()
onMounted(ensureTips)

const group = ref(groups[0])
const items = computed(() => categories[group.value])
const item = ref(items.value[0])
function changeItem(next: string) {
  item.value = next
}
function changeGroup(next: string) {
  group.value = next
  changeItem(items.value[0])
}
</script>
<template>
  <motion.section
    class="min-w-0 text-card-foreground"
    data-component="cascade"
    :initial="reduce ? false : { opacity: 0, y: 3 }"
    :animate="{ opacity: 1, y: 0 }"
    :transition="{ duration: 0.16 }"
  >
    <CardTitle><h2>级联菜单</h2></CardTitle>
    <div class="flex flex-wrap items-center gap-3">
      <div class="grid gap-1.5">
        <small>分组</small>
        <Select :model-value="group" @update:model-value="(value) => changeGroup(String(value))">
          <SelectTrigger aria-label="分组" data-tip="选择分组" class="min-w-24 justify-between">
            <SelectValue placeholder="选择分组" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem v-for="choice in groups" :key="choice" :value="choice">{{ choice }}</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div class="grid gap-1.5">
        <small>项目</small>
        <Select :model-value="item" @update:model-value="(value) => changeItem(String(value))">
          <SelectTrigger aria-label="项目" data-tip="选择项目" class="min-w-24 justify-between">
            <SelectValue placeholder="选择项目" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem v-for="choice in items" :key="choice" :value="choice">{{ choice }}</SelectItem>
          </SelectContent>
        </Select>
      </div>
    </div>
    <output>{{ group }} / {{ item }}</output>
  </motion.section>
</template>
