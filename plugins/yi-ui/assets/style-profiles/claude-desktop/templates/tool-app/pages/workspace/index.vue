<script setup lang="ts">
import { onMounted, onBeforeUnmount, shallowRef } from 'vue'
import { PanelLeft, SquarePen, Search } from '@lucide/vue'
import { motion } from 'motion-v'
import { Button } from '@/components/ui/button'
import Rail from '../../components/rail/index.vue'
import Conversation from '../../components/conversation/index.vue'
import History from '../../components/history/index.vue'
import IconTooltip from '../../components/icon-tooltip/index.vue'
import { createDesk, iconClass, entrance } from '../../desk'
const desk = createDesk()
const s = shallowRef(desk.get())
const remove = desk.subscribe(() => (s.value = desk.get()))
let stop: () => void
onMounted(() => (stop = desk.mount('chat')))
onBeforeUnmount(() => {
  remove()
  stop()
})
</script>
<template>
  <div class="flex h-dvh min-w-0 overflow-hidden bg-background text-foreground antialiased">
    <IconTooltip />
    <a class="sr-only focus:not-sr-only" href="#main">跳到主要内容</a>
    <Rail :desk="desk" :s="s" />
    <Button
      v-if="s.mobile && s.rail"
      aria-label="收起导航"
      data-tip="收起导航"
      class="fixed inset-0 z-20 h-dvh w-full rounded-none bg-[var(--yi-scrim)] hover:bg-[var(--yi-scrim)]"
      @click="desk.patch({ rail: false })"
    />
    <main id="main" tabindex="-1" :inert="s.mobile && s.rail" class="flex min-w-0 flex-1 flex-col">
      <header class="flex h-[54px] shrink-0 items-center gap-1 px-3">
        <Button
          v-if="!s.rail"
          id="rail-toggle"
          :class="iconClass"
          aria-label="侧栏"
          :aria-expanded="false"
          data-tip="展开侧栏"
          variant="ghost"
          @click="desk.patch({ rail: true })"
          ><PanelLeft aria-hidden="true"
        /></Button>
        <h1 v-if="s.active" class="min-w-0 truncate pl-1 text-sm font-medium">{{ s.active.title }}</h1>
        <span v-else class="truncate pl-1 text-sm text-muted-foreground">{{ s.project }}</span>
        <div v-if="!s.rail" class="ml-auto flex gap-1">
          <Button
            variant="ghost"
            aria-label="搜索会话"
            data-tip="搜索会话"
            :class="iconClass"
            @click="desk.patch({ search: true, query: '', selected: -1 })"
            ><Search aria-hidden="true"
          /></Button>
          <Button
            variant="ghost"
            aria-label="新建会话"
            data-tip="新建会话"
            :class="iconClass"
            @click="desk.open()"
            ><SquarePen aria-hidden="true"
          /></Button>
        </div>
      </header>
      <Conversation :desk="desk" :s="s" />
    </main>
    <History :desk="desk" :s="s" />
    <motion.div
      v-if="s.toast"
      class="fixed inset-x-3 bottom-4 z-50 mx-auto w-fit rounded-xl bg-foreground px-4 py-2 text-sm text-background"
      role="alert"
      :initial="entrance(s.reduced)"
      :animate="{ opacity: 1, y: 0 }"
      >{{ s.toast }}</motion.div
    >
  </div>
</template>
