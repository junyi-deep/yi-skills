<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { motion, useReducedMotion } from 'motion-v'
import { ensureTips } from '../../../kit/tooltip.js'
import { CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select'
const pages = ['第 1 页', '第 2 页', '第 3 页']
const reduce = useReducedMotion()
onMounted(ensureTips)

const index = ref(0)
function choosePage(page: string) {
  index.value = pages.indexOf(page)
}
</script>
<template>
  <motion.section
    class="min-w-0 text-card-foreground"
    data-component="pagination"
    :initial="reduce ? false : { opacity: 0, y: 3 }"
    :animate="{ opacity: 1, y: 0 }"
    :transition="{ duration: 0.16 }"
  >
    <CardTitle><h2>分页</h2></CardTitle>
    <nav aria-label="结果页码" class="row">
      <Button variant="outline" :disabled="index === 0" @click="index--">上一页</Button>
      <Select :model-value="pages[index]" @update:model-value="(value) => choosePage(String(value))">
        <SelectTrigger aria-label="当前页" data-tip="选择当前页" class="min-w-24 justify-between">
          <SelectValue placeholder="选择当前页" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem v-for="choice in pages" :key="choice" :value="choice">{{ choice }}</SelectItem>
        </SelectContent>
      </Select>
      <Button variant="outline" :disabled="index === pages.length - 1" @click="index++">下一页</Button>
    </nav>
    <output>显示第 {{ index * 10 + 1 }}–{{ (index + 1) * 10 }} 条记录</output>
  </motion.section>
</template>
