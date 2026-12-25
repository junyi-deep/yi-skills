<script setup lang="ts">
import { motion } from 'motion-v'
import { Button } from '@/components/ui/button'
import { BriefcaseBusiness, MessageCircle } from '@lucide/vue'
import { modes, type Mode } from '../../workspace'
import { curve } from '../../appearance'
defineProps<{ value: Mode; reduce: boolean }>()
const emit = defineEmits<{ change: [mode: Mode] }>()
const choices = ['chat', 'work'] as const
function move(e: KeyboardEvent, mode: Mode) {
  if (!['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(e.key)) return
  e.preventDefault()
  const target =
    e.key === 'ArrowRight' && mode === 'work'
      ? 'code'
      : e.key === 'Home' || e.key === 'ArrowLeft'
        ? 'chat'
        : 'work'
  emit('change', target)
  queueMicrotask(() =>
    document
      .querySelector<HTMLElement>(target === 'code' ? '#application-menu' : '[data-mode=' + target + ']')
      ?.focus(),
  )
}
</script>
<template>
  <div
    v-if="value !== 'code'"
    role="group"
    aria-label="工作模式"
    class="relative inline-flex items-center rounded-full bg-muted p-0.5 ring-1 ring-border/60"
  >
    <Button
      v-for="mode in choices"
      :key="mode"
      type="button"
      variant="ghost"
      class="relative h-[30px] min-w-16 gap-1.5 rounded-full border-0 px-3 text-[13px] font-medium"
      :class="
        mode === value
          ? 'bg-[var(--yi-accent-soft)] text-foreground hover:bg-[var(--yi-accent-soft)] dark:hover:bg-[var(--yi-accent-soft)]'
          : 'text-muted-foreground hover:bg-accent dark:hover:bg-accent'
      "
      :data-mode="mode"
      :aria-label="modes[mode].name"
      :aria-pressed="mode === value"
      :data-tip="mode === 'chat' ? '切换至对话' : '切换至工作'"
      :tabindex="value === mode ? 0 : -1"
      @keydown="move($event, mode)"
      @click="emit('change', mode)"
    >
      <motion.span
        v-if="value === mode"
        :layout-id="reduce ? undefined : 'yi-chat-mode'"
        :transition="curve(reduce, 0.2)"
        class="absolute inset-0 rounded-full bg-card shadow-sm ring-1 ring-foreground/5"
      />
      <component
        :is="mode === 'chat' ? MessageCircle : BriefcaseBusiness"
        class="relative size-3.5"
        aria-hidden="true"
      /><span class="relative">{{ modes[mode].name }}</span>
    </Button>
  </div>
</template>
