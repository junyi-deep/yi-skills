<script setup lang="ts">
import { onMounted, ref, computed, watch, useId } from 'vue'
import { motion, useReducedMotion } from 'motion-v'
import { ensureTips } from '../../../kit/tooltip.js'
import { CardTitle } from '@/components/ui/card'
import { Popover, PopoverTrigger, PopoverContent } from '@/components/ui/popover'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

const choices = ['通用 · 标准', '通用 · 快速', '推理 · 深度', '推理 · 代码', '本地 · 离线']
function filterModels(selected: string, query: string) {
  return [selected, ...choices.filter((name) => name !== selected)].filter((name) =>
    name.includes(query.trim()),
  )
}
const reduce = useReducedMotion()
onMounted(ensureTips)

const uid = useId()
const input = ref<{ $el: HTMLInputElement }>()
const selected = ref(choices[0])
const draft = ref(selected.value)
const query = ref('')
const active = ref(0)
const open = ref(false)
const filtered = computed(() => filterModels(selected.value, query.value))
function show(value = '') {
  query.value = value
  active.value = 0
  open.value = true
}
function close() {
  open.value = false
  draft.value = selected.value
}
function select(model: string) {
  input.value?.$el.focus()
  selected.value = model
  draft.value = model
  open.value = false
}
function focus(event: FocusEvent) {
  ;(event.target as HTMLInputElement).select()
  show()
}
function edit(event: Event) {
  if (!(event as InputEvent).isComposing) show((event.target as HTMLInputElement).value)
}
function outside(event: CustomEvent) {
  if (event.detail.originalEvent.target === input.value?.$el) event.preventDefault()
}
function onKey(event: KeyboardEvent) {
  if (event.isComposing) return
  if (event.key === 'Escape') {
    event.preventDefault()
    close()
  }
  if (event.key === 'Tab') close()
  if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
    event.preventDefault()
    const size = filtered.value.length
    if (!open.value) show()
    else if (size) active.value = (active.value + (event.key === 'ArrowDown' ? 1 : -1) + size) % size
  }
  if (event.key === 'Enter' && open.value) {
    event.preventDefault()
    const value = filtered.value[active.value]
    if (value) select(value)
  }
}
watch(active, (i) => document.getElementById(uid + '-' + i)?.scrollIntoView({ block: 'nearest' }), {
  flush: 'post',
})
</script>
<template>
  <motion.section
    class="min-w-0 text-card-foreground"
    data-component="model-picker"
    :initial="reduce ? false : { opacity: 0, y: 3 }"
    :animate="{ opacity: 1, y: 0 }"
    :transition="{ duration: 0.16 }"
  >
    <CardTitle><h2>模型选择</h2></CardTitle>

    <Popover :open="open" @update:open="(next) => (next ? show() : close())">
      <div class="model-input">
        <PopoverTrigger as-child>
          <Button variant="ghost" size="icon" aria-label="选择模型" data-tip="展开或收起可选模型">
            <svg aria-hidden="true" class="icon"><use href="#search" /></svg>
          </Button>
        </PopoverTrigger>
        <Input
          ref="input"
          inputmode="search"
          aria-label="查找模型"
          role="combobox"
          aria-autocomplete="list"
          :aria-controls="uid"
          :aria-expanded="open"
          :aria-activedescendant="open && filtered.length ? uid + '-' + active : undefined"
          v-model="draft"
          @focus="focus"
          @click="!open && show()"
          @input="edit"
          @compositionend="edit"
          @keydown="onKey"
        />
      </div>
      <PopoverContent
        align="start"
        class="max-w-[calc(100vw-1.5rem)] p-1"
        @open-auto-focus.prevent
        @close-auto-focus.prevent
        @interact-outside="outside"
        aria-label="可选模型"
      >
        <div :id="uid" role="listbox" aria-label="可选模型" class="grid">
          <Button
            v-for="(model, i) in filtered"
            :key="model"
            :id="uid + '-' + i"
            :variant="active === i ? 'secondary' : 'ghost'"
            class="justify-between"
            role="option"
            :aria-selected="model === selected"
            :tabindex="-1"
            @mousedown.prevent
            @pointermove="active = i"
            @click="select(model)"
          >
            {{ model }}
            <small v-if="model === selected">最近使用</small>
          </Button>
          <p v-if="!filtered.length" class="p-2 text-muted-foreground">没有匹配的模型</p>
        </div>
      </PopoverContent>
    </Popover>
    <output>当前使用{{ selected }}</output>
  </motion.section>
</template>
