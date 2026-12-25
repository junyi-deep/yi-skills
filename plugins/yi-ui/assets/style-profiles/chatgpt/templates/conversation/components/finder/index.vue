<script setup lang="ts">
import { ref, computed } from 'vue'
import { motion } from 'motion-v'
import { X, Search, CircleX, MessageSquare } from '@lucide/vue'
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { matches, type Session } from '../../workspace'
import { curve, iconButton } from '../../appearance'
import { move } from './move'
const props = defineProps<{ open: boolean; items: Session[]; reduce: boolean }>()
const emit = defineEmits<{ change: [v: boolean]; pick: [item: Session] }>()
const query = ref('')
const rows = computed(() => matches(props.items, query.value))
function clear() {
  query.value = ''
  document.getElementById('history-query')?.focus()
}
</script>
<template>
  <Dialog :open="open" @update:open="emit('change', $event)">
    <DialogContent
      :show-close-button="false"
      class="overflow-hidden rounded-[var(--yi-radius-dialog)] bg-card p-0 shadow-[var(--yi-shadow-float)] sm:max-w-[580px]"
      @keydown="move"
    >
      <DialogTitle class="sr-only">搜索历史</DialogTitle
      ><DialogDescription class="sr-only">查找任务标题和消息，方向键选择，回车打开。</DialogDescription>
      <motion.div
        :initial="reduce ? false : { opacity: 0.4, y: 5 }"
        :animate="{ opacity: 1, y: 0 }"
        :transition="curve(reduce)"
      >
        <div class="flex h-14 items-center gap-2 border-b border-border px-3">
          <Search class="size-5 text-muted-foreground" aria-hidden="true" />
          <Input
            v-model="query"
            autofocus
            type="search"
            id="history-query"
            aria-label="搜索任务或消息"
            placeholder="搜索历史"
            class="min-w-0 flex-1 border-0 bg-transparent px-0 shadow-none focus-visible:ring-0 dark:bg-transparent [&::-webkit-search-cancel-button]:hidden"
          />
          <Button
            v-if="query"
            variant="ghost"
            :class="iconButton"
            aria-label="清空搜索"
            data-tip="清空搜索"
            @click="clear"
            ><CircleX aria-hidden="true"
          /></Button>
          <Button
            variant="ghost"
            :class="iconButton"
            aria-label="关闭"
            data-tip="关闭"
            @click="emit('change', false)"
            ><X aria-hidden="true"
          /></Button>
        </div>
        <div class="max-h-[56dvh] min-h-40 overflow-y-auto p-2" id="history-results">
          <p v-if="rows.length" class="px-2 py-2 text-xs text-muted-foreground">
            {{ query ? '搜索结果' : '最近任务' }}
          </p>
          <p v-else class="py-12 text-center text-muted-foreground">
            {{ query ? '没有相关任务' : '还没有历史记录' }}
          </p>
          <Button
            v-for="{ item, excerpt } in rows"
            variant="ghost"
            class="flex h-auto w-full min-w-0 justify-start gap-3 rounded-xl p-2 text-left font-normal focus-visible:bg-accent"
            :data-tip="'打开历史任务：' + item.title"
            :key="item.id"
            @click="emit('pick', item)"
          >
            <MessageSquare aria-hidden="true" /><span class="grid min-w-0 gap-1"
              ><span class="truncate">{{ item.title }}</span
              ><span class="truncate text-xs text-muted-foreground">{{ excerpt }}</span></span
            >
          </Button>
        </div></motion.div
      ></DialogContent
    ></Dialog
  >
</template>
