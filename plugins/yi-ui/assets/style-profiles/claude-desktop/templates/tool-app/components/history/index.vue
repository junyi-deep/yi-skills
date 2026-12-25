<script setup lang="ts">
import { motion } from 'motion-v'
import { Search, X, MessageCircle, CornerDownLeft } from '@lucide/vue'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog'
import { focusLater, entrance, dialogClass, iconClass, searchInput, type View } from '../../desk'
defineProps<View>()
</script>
<template>
  <Dialog :open="s.search" @update:open="(search) => desk.patch({ search })">
    <DialogContent
      :show-close-button="false"
      :class="dialogClass"
      @open-auto-focus.prevent="focusLater('history-query')"
    >
      <DialogTitle class="sr-only">搜索会话</DialogTitle>
      <motion.div
        :initial="entrance(s.reduced)"
        :animate="{ opacity: 1, y: 0 }"
        :transition="{ duration: s.reduced ? 0 : 0.14 }"
      >
        <div class="flex items-center border-b border-border px-3 py-2">
          <Search aria-hidden="true" class="size-4 text-muted-foreground" />
          <Input
            id="history-query"
            type="search"
            aria-label="会话关键字"
            :model-value="s.query"
            :class="searchInput"
            @update:model-value="(v) => desk.patch({ query: String(v), selected: -1 })"
            @keydown="desk.navigateResults($event, true)"
            placeholder="搜索会话或消息…"
          />
          <Button
            v-if="s.query"
            variant="ghost"
            :class="iconClass"
            aria-label="清空搜索"
            data-tip="清空搜索"
            @click="
              () => {
                desk.patch({ query: '', selected: -1 })
                focusLater('history-query')
              }
            "
            ><X aria-hidden="true"
          /></Button>
          <Button
            variant="ghost"
            :class="iconClass"
            aria-label="关闭"
            data-tip="关闭"
            @click="desk.patch({ search: false })"
            ><X aria-hidden="true"
          /></Button>
        </div>
        <div class="max-h-[50dvh] overflow-y-auto p-2">
          <p class="px-3 py-2 text-xs text-muted-foreground">
            {{ desk.results().length ? (s.query ? '搜索结果' : '最近会话') : '没有匹配的会话。' }}
          </p>
          <Button
            v-for="({ thread, preview }, i) in desk.results()"
            :id="'result-' + i"
            :key="i"
            variant="ghost"
            :aria-label="thread.title"
            :data-tip="'打开会话：' + thread.title"
            @click="desk.open(thread)"
            :class="[
              'h-auto w-full justify-start gap-3 rounded-xl px-3 py-2.5 text-left',
              i === s.selected ? 'bg-accent' : '',
            ]"
          >
            <MessageCircle aria-hidden="true" class="text-muted-foreground" /><span
              class="grid min-w-0 flex-1 gap-1"
              ><span class="truncate">{{ thread.title }}</span
              ><small class="truncate font-normal text-muted-foreground">{{ preview }}</small></span
            ><CornerDownLeft v-if="i === s.selected" aria-hidden="true" />
          </Button></div></motion.div></DialogContent
  ></Dialog>
</template>
