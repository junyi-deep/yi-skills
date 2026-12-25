<script setup lang="ts">
import { Badge } from '@/components/ui/badge'
import { motion } from 'motion-v'
import type { Feedback } from '../../workspace'
import { curve } from '../../appearance'
defineProps<{ state: Feedback; reduce: boolean }>()
const mark = { loading: 'loading', success: 'check', error: 'warning', stopped: 'stop', idle: '' }
</script>
<template>
  <span role="status" aria-live="polite" class="min-w-0">
    <Badge
      v-if="state.kind !== 'idle'"
      variant="outline"
      class="h-auto max-w-full gap-1 border-0 p-0 text-xs font-normal"
      :class="state.kind === 'error' ? 'text-destructive whitespace-normal' : 'text-muted-foreground'"
    >
      <motion.svg
        :key="state.kind"
        aria-hidden="true"
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="1.8"
        :initial="reduce ? false : { scale: 0.6, opacity: 0 }"
        :animate="{ opacity: 1, scale: 1, rotate: !reduce && state.kind === 'loading' ? 360 : 0 }"
        :transition="{
          ...curve(reduce),
          rotate: {
            repeat: !reduce && state.kind === 'loading' ? Infinity : 0,
            duration: reduce ? 0 : 1,
            ease: 'linear',
          },
        }"
        ><use :href="'#yi-icon-' + mark[state.kind]"
      /></motion.svg>
      <span :class="state.kind === 'error' ? '' : 'sr-only'">{{ state.text }}</span>
    </Badge>
  </span>
</template>
