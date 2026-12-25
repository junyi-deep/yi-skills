<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { motion, useReducedMotion } from 'motion-v'
import { ensureTips } from '../../../kit/tooltip.js'
import { CardTitle } from '@/components/ui/card'
import {
  ContextMenu,
  ContextMenuTrigger,
  ContextMenuContent,
  ContextMenuItem,
} from '@/components/ui/context-menu'
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from '@/components/ui/dropdown-menu'
import { Button } from '@/components/ui/button'
const actions = [
  ['查看路径', 'src/main.ts'],
  ['查看类型', 'TypeScript'],
]
const reduce = useReducedMotion()
onMounted(ensureTips)
const choice = ref('')
</script>
<template>
  <motion.section
    class="min-w-0 text-card-foreground"
    data-component="context-menu"
    :initial="reduce ? false : { opacity: 0, y: 3 }"
    :animate="{ opacity: 1, y: 0 }"
    :transition="{ duration: 0.16 }"
  >
    <CardTitle><h2>上下文菜单</h2></CardTitle>
    <ContextMenu>
      <ContextMenuTrigger
        class="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-muted p-2"
      >
        <span>main.ts</span>
        <DropdownMenu>
          <DropdownMenuTrigger as-child><Button variant="outline">文件操作</Button></DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem v-for="[title, value] in actions" :key="title" @select="choice = value">
              {{ title }}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </ContextMenuTrigger>
      <ContextMenuContent>
        <ContextMenuItem v-for="[title, value] in actions" :key="title" @select="choice = value">
          {{ title }}
        </ContextMenuItem>
      </ContextMenuContent>
    </ContextMenu>
    <output>{{ choice }}</output>
  </motion.section>
</template>
