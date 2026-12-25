<script setup lang="ts">
import { computed } from 'vue'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  Activity,
  ArrowRightLeft,
  Check,
  ChevronDown,
  CircleAlert,
  Cloud,
  Cpu,
  LoaderCircle,
  RotateCw,
  Server,
  Users,
} from '@lucide/vue'
import { motion, useReducedMotion } from 'motion-v'
import { quotaHint, statusHint, tones, type Mode, type Provider } from '../../catalog'
import QuotaMeter from '../quota-meter/index.vue'

const icons = { official: Cloud, team: Users, local: Cpu, backup: Server }
const props = defineProps<{ row: Provider; mode: Mode; active: boolean; open: boolean }>()
const emit = defineEmits<{ check: []; choose: []; expand: [] }>()
const reduced = useReducedMotion()
const failed = computed(() => props.row.latency === null)
const locked = computed(() => props.active || failed.value || props.row.checking)
const primaryHint = computed(() =>
  props.active
    ? '正在使用' + props.row.label
    : props.row.checking
      ? '请等待检测完成'
      : failed.value
        ? '重试连接成功后可切换'
        : '切换到' + props.row.label,
)
const detailsHint = computed(() => (props.open ? '收起' : '查看') + props.row.label + '的用量说明')
</script>
<template>
  <article
    :data-provider="row.id"
    :aria-current="active"
    :aria-label="row.label"
    class="rounded-xl border transition-colors duration-150 motion-reduce:transition-none"
    :class="
      active ? tones[mode].active : 'border-border bg-card hover:border-[color:var(--yi-control-border)]'
    "
  >
    <div
      class="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-2 gap-y-3 p-3 sm:gap-x-4 sm:px-4 lg:grid-cols-[minmax(0,1fr)_9rem_auto_auto]"
    >
      <div
        class="col-start-1 col-end-3 row-start-1 flex min-w-0 items-center gap-3 pr-12 lg:col-end-2 lg:pr-0"
      >
        <span
          class="grid size-10 shrink-0 place-items-center rounded-xl border border-border bg-card text-foreground"
          ><component :is="icons[row.kind]" aria-hidden="true" class="size-5"
        /></span>
        <div class="min-w-0">
          <h3 class="truncate text-sm font-semibold">{{ row.label }}</h3>
          <div class="mt-1 flex items-center gap-2 text-xs text-muted-foreground">
            <span class="truncate">{{ row.model }}</span>
            <Badge
              v-if="failed"
              variant="outline"
              class="border-transparent bg-[var(--yi-danger-soft)] px-1.5 text-xs text-destructive"
              ><CircleAlert aria-hidden="true" class="size-3" />连接超时</Badge
            >
          </div>
        </div>
      </div>
      <QuotaMeter :used="row.used" :elapsed="row.elapsed" />
      <div class="flex items-center gap-1 sm:gap-2">
        <Button
          type="button"
          data-action="check"
          variant="ghost"
          :aria-label="statusHint(row)"
          :data-tip="statusHint(row)"
          :aria-busy="row.checking"
          :aria-disabled="row.checking"
          @click="!row.checking && emit('check')"
          class="h-8 w-[82px] gap-1 rounded-lg px-1.5 text-xs font-medium tabular-nums pointer-coarse:min-h-11"
          :class="failed ? 'text-destructive' : 'text-muted-foreground'"
        >
          <component
            :is="row.checking ? LoaderCircle : failed ? RotateCw : Activity"
            aria-hidden="true"
            class="size-4"
            :class="row.checking && 'motion-safe:animate-spin'"
          />
          {{ row.checking ? '检测中' : failed ? '重试' : row.latency + ' ms' }}
        </Button>
        <Button
          type="button"
          data-action="switch"
          :variant="active ? 'ghost' : 'outline'"
          :aria-disabled="locked"
          :aria-label="primaryHint"
          :data-tip="primaryHint"
          @click="!locked && emit('choose')"
          class="h-8 min-w-[70px] gap-1 rounded-lg px-2 text-xs font-medium pointer-coarse:min-h-11"
          :class="
            active
              ? 'cursor-default bg-card shadow-none hover:bg-card ' + tones[mode].text
              : locked
                ? 'cursor-not-allowed text-muted-foreground'
                : 'bg-card'
          "
        >
          <component :is="active ? Check : ArrowRightLeft" aria-hidden="true" class="size-4" />
          {{ active ? '使用中' : '切换' }}
        </Button>
      </div>
      <Button
        type="button"
        variant="ghost"
        class="col-start-2 row-start-1 size-8 justify-self-end rounded-lg p-0 text-muted-foreground lg:col-start-4 pointer-coarse:size-11"
        @click="emit('expand')"
        data-action="expand"
        :aria-label="detailsHint"
        :data-tip="detailsHint"
        :aria-expanded="open"
        :aria-controls="'details-' + row.id"
      >
        <motion.span
          :initial="false"
          :animate="{ rotate: open ? 180 : 0 }"
          :transition="{ duration: reduced ? 0 : 0.18 }"
        >
          <ChevronDown aria-hidden="true" class="size-4" />
        </motion.span>
      </Button>
    </div>
    <div
      :hidden="!open"
      :id="'details-' + row.id"
      class="mx-3 border-t border-border py-3 text-xs leading-5 text-muted-foreground sm:mx-4"
    >
      <p class="font-medium text-foreground break-all">{{ row.label }} · {{ row.model }}</p>
      <p>{{ quotaHint(row.used, row.elapsed) }}竖线标记当前时间进度。</p>
      <p v-if="failed" class="text-destructive">模拟请求未在限时内返回。请重试连接，恢复后再切换。</p>
    </div>
  </article>
</template>
