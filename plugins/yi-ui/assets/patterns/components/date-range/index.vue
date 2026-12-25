<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { motion, useReducedMotion } from 'motion-v'
import { ensureTips } from '../../../kit/tooltip.js'
import { CardTitle } from '@/components/ui/card'
import { Popover, PopoverTrigger, PopoverContent } from '@/components/ui/popover'
import { Button } from '@/components/ui/button'
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select'

const names = ['开始', '结束']
const week = [...'一二三四五六日']
const pad = (n: number) => String(n).padStart(2, '0')
function today() {
  const now = new Date()
  return [now.getFullYear(), pad(now.getMonth() + 1), pad(now.getDate())].join('-')
}
const years = Array.from({ length: 201 }, (_, i) => String(new Date().getFullYear() + i - 100))
const months = Array.from({ length: 12 }, (_, i) => pad(i + 1))
function days(year: string, month: string) {
  const offset = (new Date(+year, +month - 1, 1).getDay() + 6) % 7
  return Array.from({ length: offset + new Date(+year, +month, 0).getDate() }, (_, i) => {
    const day = i - offset + 1
    return { day, value: day > 0 ? [year, month, pad(day)].join('-') : '' }
  })
}
function invalid([from, to]: string[]) {
  return Boolean(from && to && to < from)
}
function describe(dates: string[]) {
  if (!dates.every(Boolean)) return '请选择起止日期'
  return invalid(dates) ? '结束日期应晚于或等于开始日期' : dates.join(' 至 ')
}

const reduce = useReducedMotion()
onMounted(ensureTips)

const dates = ref(['', ''])
const index = ref(-1)
const year = ref(years[100])
const month = ref(months[0])
function choose(i: number, open: boolean) {
  if (!open) {
    if (index.value === i) index.value = -1
    return
  }
  const [y, m] = (dates.value[i] || dates.value[0] || today()).split('-')
  year.value = y
  month.value = m
  index.value = i
}
function commit(i: number, value: string) {
  dates.value[i] = value
  index.value = -1
}
</script>
<template>
  <motion.section
    class="min-w-0 text-card-foreground"
    data-component="date-range"
    :initial="reduce ? false : { opacity: 0, y: 3 }"
    :animate="{ opacity: 1, y: 0 }"
    :transition="{ duration: 0.16 }"
  >
    <CardTitle><h2>日期区间</h2></CardTitle>

    <div class="flex flex-wrap gap-3">
      <Popover
        v-for="(name, i) in names"
        :key="name"
        :open="index === i"
        @update:open="(next) => choose(i, next)"
      >
        <PopoverTrigger as-child>
          <Button variant="outline" :data-tip="'选择' + name + '日期'">
            {{ name }} · {{ dates[i] || '选择日期' }}
          </Button>
        </PopoverTrigger>
        <PopoverContent
          align="start"
          :aria-label="'选择' + name + '日期'"
          class="max-w-[calc(100vw-1rem)]"
        >
          <div class="flex justify-between gap-2">
            <Select v-model="year">
              <SelectTrigger aria-label="年份" data-tip="选择年份"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem v-for="y in years" :key="y" :value="y">{{ y }}</SelectItem>
              </SelectContent>
            </Select>
            <Select v-model="month">
              <SelectTrigger aria-label="月份" data-tip="选择月份"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem v-for="m in months" :key="m" :value="m">{{ m }}</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div class="grid grid-cols-7 gap-0.5 text-center">
            <small v-for="day in week" :key="day">{{ day }}</small>
            <template v-for="({ day, value }, pos) in days(year, month)" :key="value || pos">
              <Button
                v-if="value"
                :variant="dates[i] === value ? 'default' : 'ghost'"
                :aria-label="value"
                :aria-pressed="dates[i] === value"
                class="size-auto min-h-8 p-0"
                @click="commit(i, value)"
              >
                {{ day }}
              </Button>
              <span v-else />
            </template>
          </div>
          <div class="flex justify-end gap-1">
            <Button variant="ghost" @click="commit(i, '')">清空</Button>
            <Button variant="outline" @click="commit(i, today())">今天</Button>
          </div>
        </PopoverContent>
      </Popover>
    </div>
    <output aria-live="polite" :class="invalid(dates) ? 'text-destructive' : ''">
      {{ describe(dates) }}
    </output>
  </motion.section>
</template>
