<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { motion, useReducedMotion } from 'motion-v'
import { ensureTips } from '../../../kit/tooltip.js'
import { CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'

const reduce = useReducedMotion()
onMounted(ensureTips)

const input = ref<{ $el: HTMLInputElement }>()
const value = ref('')
const tags = ref<string[]>([])
const error = ref('')
function key(e: KeyboardEvent) {
  if (e.key !== 'Enter' || e.isComposing) return
  e.preventDefault()
  const clean = value.value.trim()
  if (!clean) return
  if (tags.value.includes(clean)) {
    error.value = '标签已存在'
    return
  }
  tags.value.push(clean)
  value.value = ''
  error.value = ''
}
function remove(tag: string) {
  tags.value = tags.value.filter((item) => item !== tag)
  error.value = ''
  input.value?.$el.focus()
}
</script>
<template>
  <motion.section
    class="min-w-0 text-card-foreground"
    data-component="tags"
    :initial="reduce ? false : { opacity: 0, y: 3 }"
    :animate="{ opacity: 1, y: 0 }"
    :transition="{ duration: 0.16 }"
  >
    <CardTitle><h2>标签输入</h2></CardTitle>
    <div class="stack">
      <Input
        ref="input"
        aria-label="添加标签"
        placeholder="输入后按回车"
        v-model="value"
        @keydown="key"
      />
      <div class="flex flex-wrap gap-1.5">
        <Button
          v-for="tag in tags"
          :key="tag"
          variant="secondary"
          size="sm"
          :aria-label="'移除标签 ' + tag"
          :data-tip="'移除标签 ' + tag"
          @click="remove(tag)"
        >
          {{ tag }}
          <span aria-hidden="true">×</span>
        </Button>
      </div>
      <output>{{ error }}</output>
    </div>
  </motion.section>
</template>
