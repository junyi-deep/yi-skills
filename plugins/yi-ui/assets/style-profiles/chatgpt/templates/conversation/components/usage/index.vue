<script setup lang="ts">
import { ref, computed } from 'vue'
import { Maximize2, Settings, TriangleAlert } from '@lucide/vue'
import { motion } from 'motion-v'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Separator } from '@/components/ui/separator'
import { curve, iconButton, railItem } from '../../appearance'
import { periods } from './periods'
defineProps<{ reduce: boolean }>()
const used = ref<unknown[]>([36, 68])
const data = computed(() => periods(used.value))
function update(event: Event) {
  if (event instanceof CustomEvent && Array.isArray(event.detail)) used.value = [...event.detail]
}
</script>
<template>
  <div data-usage="" @usagechange="update">
    <Popover
      ><PopoverTrigger
        :class="'usage-button relative ' + iconButton"
        :aria-label="'演示用量，' + data.map((x) => x.period + x.caption).join('，')"
        data-tip="查看用量与重置时间"
      >
        <svg
          viewBox="0 0 32 32"
          fill="none"
          stroke="currentColor"
          stroke-width="2.8"
          aria-hidden="true"
          class="size-[21px] -rotate-90"
        >
          <circle
            v-for="{ period, radius } in data"
            :key="period"
            opacity=".13"
            :r="radius"
            cx="16"
            cy="16"
          />
          <motion.circle
            v-for="{ period, radius, value } in data"
            :key="'meter' + period"
            cx="16"
            cy="16"
            :r="radius"
            :pathLength="1"
            stroke-linecap="round"
            :class="(value ?? 0) >= 90 ? 'text-destructive' : ''"
            :initial="false"
            :animate="{ pathLength: (value ?? 0) / 100 }"
            :transition="curve(reduce, 0.26)"
          />
        </svg>
        <TriangleAlert
          v-if="data.some((x) => x.value === 100)"
          aria-hidden="true"
          class="usage-alert absolute right-0 bottom-0 size-3.5 bg-card text-destructive"
        />
      </PopoverTrigger>
      <PopoverContent
        align="end"
        class="w-64 max-w-[calc(100vw-20px)] rounded-2xl border-border p-2 shadow-[var(--yi-shadow-float)]"
      >
        <motion.section
          aria-label="用量摘要"
          :initial="reduce ? false : { opacity: 0, scale: 0.98 }"
          :animate="{ opacity: 1, scale: 1 }"
          :transition="curve(reduce)"
        >
          <h2 class="flex justify-between px-2 py-1 text-[13px] font-semibold">
            用量摘要<small class="font-normal text-muted-foreground">演示数据</small>
          </h2>
          <div
            v-for="{ period, value, caption, reset } in data"
            :key="period"
            class="space-y-1.5 px-2 py-2"
          >
            <div class="flex justify-between text-[13px]">
              <span>{{ period }}</span><span class="tabular-nums">{{ caption }}</span>
            </div>
            <div class="h-1 overflow-hidden rounded-full bg-accent">
              <motion.div
                :class="
                  'h-full origin-left rounded-full ' +
                  ((value ?? 0) >= 90 ? 'bg-destructive' : 'bg-primary')
                "
                :initial="reduce ? false : { scaleX: 0 }"
                :animate="{ scaleX: (value ?? 0) / 100 }"
                :transition="curve(reduce, 0.3)"
              />
            </div>
            <div class="text-xs text-muted-foreground">{{ reset }}</div>
          </div>
          <Separator class="my-2" />
          <a :class="railItem" data-tip="专注输入" href="../focus/"
            ><Maximize2 class="size-4" aria-hidden="true" />专注输入</a
          >
          <a :class="railItem" data-tip="工作台设置" href="../settings/"
            ><Settings class="size-4" aria-hidden="true" />工作台设置</a
          >
        </motion.section>
      </PopoverContent></Popover
    >
  </div>
</template>
