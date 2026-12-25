<script setup lang="ts">
import { ref, computed } from 'vue'
import { motion } from 'motion-v'
import { Check, ChevronsUpDown } from '@lucide/vue'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { layouts, control, entrance, type View } from '../../desk'
const props = defineProps<View>()
const open = ref(false),
  filtered = ref(false),
  active = ref(-1)
const rows = computed(() =>
  layouts.filter((x) => !filtered.value || x.label.includes(props.s.layoutText.trim())),
)
function select(label: string) {
  props.desk.setLayout(label)
  open.value = false
  filtered.value = false
}
function key(e: KeyboardEvent) {
  if (e.isComposing) return
  const n = rows.value.length
  if (e.key === 'Escape') select(layouts.find((item) => item.id === props.s.workspace.layout)!.label)
  if (e.key === 'Enter' && open.value && n) {
    e.preventDefault()
    select(rows.value[active.value]?.label || rows.value[0].label)
  }
  if (['ArrowUp', 'ArrowDown'].includes(e.key) && n) {
    e.preventDefault()
    open.value = true
    active.value =
      e.key === 'ArrowDown' ? (active.value + 1) % n : active.value < 1 ? n - 1 : active.value - 1
  }
}
function change(v: string | number) {
  props.desk.setLayout(String(v))
  filtered.value = true
  open.value = true
  active.value = -1
}
</script>
<template>
  <div class="relative">
    <Input
      role="combobox"
      id="layout"
      aria-label="默认布局"
      :aria-expanded="open"
      aria-controls="layouts"
      aria-autocomplete="list"
      autocomplete="off"
      :aria-invalid="s.invalid"
      :aria-activedescendant="open && rows[active] ? 'option-' + active : undefined"
      :class="control + ' pr-9'"
      :model-value="s.layoutText"
      @focus="open = true"
      @click="open = true"
      @blur="
        () => {
          open = false
          filtered = false
        }
      "
      @update:model-value="change"
      @keydown="key"
    />
    <ChevronsUpDown
      aria-hidden="true"
      class="pointer-events-none absolute top-2.5 right-3 size-4 text-muted-foreground"
    />
    <motion.div
      v-if="open"
      role="listbox"
      aria-label="可选布局"
      id="layouts"
      :initial="entrance(s.reduced)"
      :animate="{ opacity: 1, y: 0 }"
      :transition="{ duration: s.reduced ? 0 : 0.12 }"
      class="absolute top-full z-20 mt-1 w-full rounded-xl border border-border bg-popover p-1 shadow-[var(--yi-shadow-float)]"
    >
      <p v-if="!rows.length" class="p-2 text-sm text-muted-foreground">没有匹配的布局</p>
      <Button
        v-for="(item, i) in rows"
        :key="item.id"
        role="option"
        tabindex="-1"
        :id="'option-' + i"
        :data-tip="item.hint"
        :aria-selected="s.workspace.layout === item.id"
        variant="ghost"
        :class="['h-9 w-full justify-between px-3 pointer-coarse:h-11', i === active ? 'bg-accent' : '']"
        @mousedown.prevent
        @click="select(item.label)"
        >{{ item.label }}<Check v-if="s.workspace.layout === item.id" aria-hidden="true"
      /></Button>
    </motion.div>
  </div>
</template>
