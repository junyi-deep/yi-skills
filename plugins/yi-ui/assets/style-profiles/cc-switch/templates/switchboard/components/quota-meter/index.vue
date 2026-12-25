<script setup lang="ts">
import { computed } from 'vue'
import { CircleGauge, Clock3 } from '@lucide/vue'
import { motion, useReducedMotion } from 'motion-v'
import { quotaHint } from '../../catalog'

const props = defineProps<{ used: number; elapsed: number }>()
const reduced = useReducedMotion()
const fast = computed(() => props.used > props.elapsed)
</script>
<template>
  <div
    class="flex min-w-0 flex-col gap-1.5 text-xs tabular-nums"
    role="meter"
    aria-label="本周额度已用"
    aria-valuemin="0"
    aria-valuemax="100"
    :aria-valuenow="used"
    :aria-valuetext="quotaHint(used, elapsed)"
  >
    <div class="flex items-center justify-between gap-1">
      <span class="text-muted-foreground">周额度</span>
      <span
        class="flex items-center gap-1 font-medium"
        :class="fast ? 'text-[color:var(--yi-warning)]' : 'text-[color:var(--yi-success)]'"
      >
        <component :is="fast ? CircleGauge : Clock3" aria-hidden="true" class="size-3.5" />{{ used }}%
      </span>
    </div>
    <div class="relative h-1.5 rounded-full bg-foreground/10">
      <motion.div
        :initial="false"
        :animate="{ scaleX: used / 100 }"
        :transition="{ duration: reduced ? 0 : 0.18 }"
        class="h-full origin-left rounded-full"
        :class="fast ? 'bg-[var(--yi-warning)]' : 'bg-[var(--yi-success)]'"
      />
      <span
        class="absolute -top-0.5 h-2.5 w-0.5 rounded-full bg-foreground/70 ring-1 ring-card"
        :style="{ left: elapsed + '%' }"
      />
    </div>
  </div>
</template>
