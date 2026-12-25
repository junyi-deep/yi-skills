<script setup lang="ts">
import { computed, ref } from 'vue'
import { motion } from 'motion-v'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu'
import {
  SquarePen,
  Search,
  Maximize2,
  Settings2,
  ListFilter,
  Folder,
  FolderOpen,
  ChevronDown,
  Pin,
  PinOff,
  BriefcaseBusiness,
  SquareTerminal,
  MessageSquare,
} from '@lucide/vue'
import { curve, iconButton, itemClass, railItem, menuPanel } from '../../appearance'
import {
  projects,
  sortOrders,
  recent,
  type Conversation,
  type Workspace,
  type Session,
} from '../../workspace'
const props = defineProps<{ state: Workspace; actions: Conversation; reduce: boolean }>()
const emit = defineEmits<{ project: [name: string]; find: []; pick: [session?: Session] }>()
const filter = ref('全部')
const order = ref(sortOrders[0])
const expanded = ref(true)
const items = computed(() =>
  recent(props.state, order.value).filter(
    (s) =>
      filter.value === '全部' ||
      (filter.value === '已固定' ? s.pinned : s.mode === (filter.value === '工作' ? 'work' : 'chat')),
  ),
)
const filters = computed(() =>
  props.state.mode === 'code' ? ['全部', '已固定'] : ['全部', '已固定', '对话', '工作'],
)
</script>
<template>
  <div class="flex h-full min-h-0 w-[248px] flex-col px-2 pb-2">
    <nav aria-label="常用操作" class="space-y-px">
      <Button variant="ghost" :class="railItem" data-tip="新建任务" id="new" @click="emit('pick')"
        ><SquarePen aria-hidden="true" class="size-[17px]" />新建任务</Button
      >
      <Button variant="ghost" :class="railItem" data-tip="搜索历史（⌘ K）" @click="emit('find')"
        ><Search class="size-[17px]" aria-hidden="true" />搜索历史<kbd
          aria-hidden="true"
          class="ml-auto text-[11px] text-muted-foreground"
          >⌘ K</kbd
        ></Button
      >
      <a href="../focus/" :class="railItem" data-tip="专注输入"
        ><Maximize2 class="size-[17px]" aria-hidden="true" />专注输入</a
      >
    </nav>
    <div class="flex-1 min-h-0 overflow-y-auto">
      <Collapsible v-if="state.mode !== 'code'" class="mt-4" v-model:open="expanded">
        <CollapsibleTrigger
          class="inline-flex h-7 cursor-pointer items-center gap-1 rounded-lg px-2 text-xs text-muted-foreground hover:bg-accent focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring focus-visible:outline-none"
          :data-tip="expanded ? '收起项目' : '展开项目'"
        >
          项目
          <motion.span :animate="{ rotate: expanded ? 0 : -90 }" :transition="curve(reduce)">
            <ChevronDown class="size-3" aria-hidden="true" />
          </motion.span>
        </CollapsibleTrigger>
        <CollapsibleContent>
          <motion.div
            :initial="reduce ? false : { opacity: 0, y: -3 }"
            :animate="{ opacity: 1, y: 0 }"
            :transition="curve(reduce)"
          >
            <Button
              v-for="{ name } in projects"
              :key="name"
              variant="ghost"
              :class="railItem + ' aria-current:bg-[var(--yi-accent-soft)]'"
              :aria-current="state.project === name ? 'true' : undefined"
              :data-tip="'打开项目：' + name"
              @click="emit('project', name)"
            >
              <component
                :is="state.project === name ? FolderOpen : Folder"
                aria-hidden="true"
                class="size-4"
              />{{ name }}
            </Button>
          </motion.div>
        </CollapsibleContent>
      </Collapsible>
      <div class="mt-5 flex items-center justify-between pl-2 text-xs text-muted-foreground">
        <h2>{{ filter === '全部' ? '最近任务' : filter }}</h2>
        <DropdownMenu
          ><DropdownMenuTrigger
            :class="iconButton"
            aria-label="筛选最近任务"
            data-tip="筛选和排序最近任务"
            ><ListFilter class="size-3.5" aria-hidden="true"
          /></DropdownMenuTrigger>
          <DropdownMenuContent :class="menuPanel"
            ><DropdownMenuRadioGroup v-model="filter">
              <DropdownMenuRadioItem
                v-for="name in filters"
                :key="name"
                :class="itemClass"
                :data-tip="'筛选' + name"
                :value="name"
                >{{ name }}</DropdownMenuRadioItem
              >
            </DropdownMenuRadioGroup>
            <DropdownMenuSeparator />
            <DropdownMenuRadioGroup aria-label="任务排序" v-model="order">
              <DropdownMenuRadioItem
                v-for="name in sortOrders"
                :key="name"
                :class="itemClass"
                :data-tip="name + '，固定任务优先'"
                :value="name"
              >
                {{ name }}
              </DropdownMenuRadioItem>
            </DropdownMenuRadioGroup>
          </DropdownMenuContent></DropdownMenu
        >
      </div>
      <div class="space-y-0.5 pb-4">
        <p v-if="!items.length" class="px-2 py-2 text-xs text-muted-foreground">
          {{ filter === '全部' ? '还没有历史任务' : '没有匹配的任务' }}
        </p>
        <motion.div
          v-for="item in items"
          :key="item.id"
          :layout="reduce ? false : 'position'"
          :transition="curve(reduce, 0.22)"
          class="group relative flex items-center"
        >
          <Button
            variant="ghost"
            :class="railItem + ' pr-8 aria-current:bg-[var(--yi-accent-soft)]'"
            :aria-current="item.id === state.session?.id ? 'true' : undefined"
            :data-tip="'打开历史任务：' + item.title"
            @click="emit('pick', item)"
          >
            <component
              :is="
                item.mode === 'work'
                  ? BriefcaseBusiness
                  : item.mode === 'code'
                    ? SquareTerminal
                    : MessageSquare
              "
              aria-hidden="true"
              class="size-4"
            /><span class="truncate">{{ item.title }}</span>
            <span
              v-if="item.project && !state.project"
              class="ml-auto text-[11px] text-muted-foreground"
              >{{ item.project }}</span
            ></Button
          >
          <Button
            variant="ghost"
            size="icon-sm"
            :data-tip="item.pinned ? '取消固定' : '固定任务'"
            :aria-label="item.pinned ? '取消固定' : '固定任务'"
            :class="
              'absolute right-0 rounded-lg ' +
              (item.pinned
                ? ''
                : 'opacity-0 group-hover:opacity-100 focus-visible:opacity-100 pointer-coarse:opacity-100')
            "
            @click="actions.pin(item.id)"
            ><PinOff v-if="item.pinned" aria-hidden="true" /><Pin v-else aria-hidden="true"
          /></Button>
        </motion.div>
      </div>
    </div>
    <a href="../settings/" :class="railItem + ' h-11'" data-tip="工作台设置"
      ><span
        class="flex size-6 items-center justify-center rounded-full bg-foreground text-[11px] font-medium text-background"
        aria-hidden="true"
        >J</span
      >工作台设置<Settings2 class="ml-auto size-4" aria-hidden="true"
    /></a>
  </div>
</template>
