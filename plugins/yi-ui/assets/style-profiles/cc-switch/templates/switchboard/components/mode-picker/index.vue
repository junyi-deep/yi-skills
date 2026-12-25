<script setup lang="ts">
import { Button } from '@/components/ui/button'
import { Layers, Route, Zap } from '@lucide/vue'
import { modes, tones, type Mode } from '../../catalog'
defineProps<{ active: Mode }>()
const emit = defineEmits<{ choose: [id: Mode] }>()
const icons = { direct: Zap, route: Route, stack: Layers }
</script>

<template>
  <div
    role="group"
    aria-label="连接模式"
    class="inline-flex w-full items-center rounded-xl bg-[var(--yi-rail)] p-1 sm:w-auto"
  >
    <Button
      v-for="{ id, label, hint } in modes"
      :key="id"
      type="button"
      :data-mode="id"
      variant="ghost"
      :aria-pressed="active === id"
      :aria-label="label"
      :data-tip="hint"
      @click="emit('choose', id)"
      class="h-8 flex-1 gap-1.5 rounded-lg px-2 text-[13px] motion-reduce:transition-none sm:flex-none sm:px-3 pointer-coarse:min-h-11"
      :class="
        active === id
          ? 'bg-card font-semibold shadow-sm hover:bg-card ' + tones[id].text
          : 'text-muted-foreground hover:bg-[var(--yi-hover)]'
      "
    >
      <component :is="icons[id]" aria-hidden="true" class="size-4" />{{ label }}
    </Button>
  </div>
</template>
