<script setup lang="ts">
import { computed } from 'vue'
import { motion } from 'motion-v'
import { ChevronDown, Ellipsis, ListFilter, MessagesSquare, Pin, PinOff } from '@lucide/vue'
import { Button } from '@/components/ui/button'
import { Collapsible, CollapsibleTrigger, CollapsibleContent } from '@/components/ui/collapsible'
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
} from '@/components/ui/dropdown-menu'
import {
  threadRows,
  railAction,
  railHeading,
  periods,
  navClass,
  menuClass,
  entrance,
  type View,
} from '../../desk'

const props = defineProps<View & { pinned?: boolean }>()
const items = computed(() => threadRows(props.s, Boolean(props.pinned)))
const action = computed(() => (props.pinned ? '取消置顶' : '置顶'))
</script>
<template>
  <section v-if="!pinned || items.length" class="mb-3" :aria-label="pinned ? '已置顶' : undefined">
    <Collapsible
      :open="pinned || s.historyOpen"
      @update:open="(historyOpen) => desk.patch({ historyOpen })"
    >
      <h2 v-if="pinned" class="px-2.5 py-2 text-xs font-medium text-muted-foreground">已置顶</h2>
      <div v-else class="group/row flex items-center">
        <CollapsibleTrigger
          :class="railHeading"
          :data-tip="s.historyOpen ? '收起最近会话' : '展开最近会话'"
          >最近会话<ChevronDown
            aria-hidden="true"
            class="size-3 transition-transform group-aria-[expanded=false]:-rotate-90"
        /></CollapsibleTrigger>
        <DropdownMenu>
          <DropdownMenuTrigger as-child
            ><Button
              variant="ghost"
              :class="[railAction, s.period === 'day' ? '' : 'visible! bg-accent']"
              id="recent-filter"
              aria-label="筛选最近会话"
              :data-tip="'筛选最近会话：' + periods.find(([id]) => id === s.period)?.[1]"
              ><ListFilter aria-hidden="true" /></Button
          ></DropdownMenuTrigger>
          <DropdownMenuContent align="end" :class="menuClass + ' w-44'">
            <DropdownMenuRadioGroup
              :model-value="s.period"
              @update:model-value="(value) => desk.patch({ period: String(value), historyOpen: true })"
            >
              <DropdownMenuRadioItem
                class="pointer-coarse:min-h-11"
                v-for="[id, label] in periods"
                :key="id"
                :value="id"
                :data-tip="'查看' + label + '的会话'"
                >{{ label }}</DropdownMenuRadioItem
              >
            </DropdownMenuRadioGroup></DropdownMenuContent
          ></DropdownMenu
        >
      </div>
      <CollapsibleContent>
        <motion.div
          v-for="item in items"
          :key="item.id"
          :initial="entrance(s.reduced)"
          :animate="{ opacity: 1, y: 0 }"
          :transition="{ duration: s.reduced ? 0 : 0.15 }"
          :class="[
            'group/row flex items-center rounded-lg hover:bg-accent focus-within:bg-accent',
            s.active === item ? 'bg-[var(--yi-accent-soft)]' : '',
          ]"
        >
          <Button
            variant="ghost"
            :id="'thread-' + item.id"
            :class="navClass + ' flex-1 pr-0'"
            :aria-current="s.active === item ? 'page' : undefined"
            :data-tip="'打开历史会话：' + item.title"
            @click="desk.open(item)"
          >
            <component
              :is="pinned ? Pin : MessagesSquare"
              class="text-muted-foreground"
              aria-hidden="true"
            /><span class="truncate">{{ item.title }}</span>
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger as-child
              ><Button
                variant="ghost"
                :class="railAction"
                :aria-label="'更多操作：' + item.title"
                :data-tip="'更多操作：' + item.title"
                ><Ellipsis aria-hidden="true" /></Button
            ></DropdownMenuTrigger>
            <DropdownMenuContent align="end" :class="menuClass + ' w-40'">
              <DropdownMenuItem
                class="pointer-coarse:min-h-11"
                :data-tip="action + '：' + item.title"
                @select="desk.pin(item.id)"
                ><component :is="pinned ? PinOff : Pin" aria-hidden="true" />{{
                  action
                }}</DropdownMenuItem
              >
            </DropdownMenuContent>
          </DropdownMenu></motion.div
        >
        <p v-if="!items.length" class="px-2.5 py-2 text-xs text-muted-foreground">
          该时段没有其他会话
        </p></CollapsibleContent
      >
    </Collapsible>
  </section>
</template>
