<script setup lang="ts">
import { onMounted, ref, computed } from 'vue'
import { motion, useReducedMotion } from 'motion-v'
import { ensureTips } from '../../../kit/tooltip.js'
import { CardTitle } from '@/components/ui/card'
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogClose,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

const commands: Record<string, string> = {
  列出文件: '文件：设计说明、产品说明',
  显示历史: '最近一次提交：调整导航',
}
function search(term: string) {
  return Object.keys(commands).filter((text) => {
    let at = 0
    return [...term.trim()].every((char) => {
      const i = text.indexOf(char, at)
      at = i + 1
      return i >= 0
    })
  })
}
const reduce = useReducedMotion()
onMounted(ensureTips)

const open = ref(false)
const result = ref('')
const query = ref('')
const index = ref(0)
const filtered = computed(() => search(query.value))
function show(next: boolean) {
  open.value = next
  query.value = ''
  index.value = 0
}
function apply(command: string) {
  result.value = commands[command]
  show(false)
}
function onKey(e: KeyboardEvent) {
  const size = filtered.value.length
  if (e.isComposing || !size) return
  if (e.key === 'Enter') {
    e.preventDefault()
    apply(filtered.value[index.value])
  }
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
    e.preventDefault()
    index.value = (index.value + (e.key === 'ArrowDown' ? 1 : -1) + size) % size
  }
}
</script>
<template>
  <motion.section
    class="min-w-0 text-card-foreground"
    data-component="command-palette"
    :initial="reduce ? false : { opacity: 0, y: 3 }"
    :animate="{ opacity: 1, y: 0 }"
    :transition="{ duration: 0.16 }"
  >
    <CardTitle><h2>命令面板</h2></CardTitle>

    <Dialog :open="open" @update:open="show">
      <DialogTrigger as-child><Button variant="outline">查找命令</Button></DialogTrigger>
      <DialogContent :show-close-button="false">
        <DialogHeader>
          <DialogTitle>查找命令</DialogTitle>
          <DialogDescription class="sr-only">输入关键词，使用上下键选择，按回车执行</DialogDescription>
        </DialogHeader>
        <Input
          v-model="query"
          aria-label="筛选命令"
          autofocus
          placeholder="输入关键词"
          @keydown="onKey"
          @input="index = 0"
        />
        <div class="grid gap-1">
          <Button
            v-for="(command, i) in filtered"
            :key="command"
            :variant="index === i ? 'secondary' : 'ghost'"
            class="justify-start"
            @click="apply(command)"
          >
            {{ command }}
          </Button>
          <small v-if="!filtered.length">没有匹配的命令</small>
        </div>
        <DialogFooter>
          <DialogClose as-child><Button variant="outline">关闭</Button></DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
    <output>{{ result }}</output>
  </motion.section>
</template>
