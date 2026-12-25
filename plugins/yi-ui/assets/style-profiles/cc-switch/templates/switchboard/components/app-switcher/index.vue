<script setup lang="ts">
import { Button } from '@/components/ui/button'
import { Asterisk, Brain, SquareTerminal } from '@lucide/vue'
import { apps, type AppId } from '../../catalog'

defineProps<{ active: AppId }>()
const emit = defineEmits<{ choose: [id: AppId] }>()
const icons = { claude: Asterisk, codex: SquareTerminal, dsh: Brain }
const colors = { claude: 'text-primary', codex: 'text-foreground', dsh: 'text-[color:var(--yi-direct)]' }
</script>
<template>
  <nav
    class="flex gap-1 rounded-xl bg-[var(--yi-rail)] p-1 md:flex-col md:bg-transparent md:p-0"
    aria-label="切换应用"
  >
    <Button
      v-for="{ id, label, short } in apps"
      :key="id"
      :data-app="id"
      type="button"
      variant="ghost"
      :aria-label="label"
      :data-tip="'管理 ' + label + ' 的供应商'"
      :aria-pressed="active === id"
      @click="emit('choose', id)"
      class="h-9 min-w-0 flex-1 justify-center gap-1.5 rounded-lg px-1 text-xs font-medium motion-reduce:transition-none md:flex-none md:justify-start md:gap-2.5 md:px-2.5 md:text-sm pointer-coarse:min-h-11"
      :class="
        active === id
          ? 'bg-[var(--yi-selected)] text-foreground hover:bg-[var(--yi-selected)]'
          : 'text-muted-foreground hover:bg-[var(--yi-hover)]'
      "
    >
      <component :is="icons[id]" aria-hidden="true" class="size-4 shrink-0" :class="colors[id]" />
      <span class="hidden md:inline">{{ label }}</span><span class="md:hidden">{{ short }}</span>
    </Button>
  </nav>
</template>
