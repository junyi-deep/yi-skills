<script setup lang="ts">
import { shallowRef, ref, onMounted, onBeforeUnmount, watch, computed } from 'vue'
import { AnimatePresence, motion } from 'motion-v'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
} from '@/components/ui/dropdown-menu'
import {
  PanelLeft,
  FolderOpen,
  X,
  ChevronsUpDown,
  MessageSquare,
  SquareTerminal,
  SquarePen,
  Copy,
  Check,
  MessageCircleDashed,
  Lightbulb,
  NotepadText,
  ListChecks,
} from '@lucide/vue'
import { createWorkspace, recent, modes, copy, type Session } from '../../workspace'
import {
  curve,
  focusInput,
  iconButton,
  itemClass,
  menuPanel,
  observeAppearance,
  appearance,
} from '../../appearance'
import IconTooltip from '../../components/icon-tooltip/index.vue'
import ModeSwitch from '../../components/mode-switch/index.vue'
import Usage from '../../components/usage/index.vue'
import Recents from '../../components/recents/index.vue'
import Context from '../../components/context/index.vue'
import Composer from '../../components/composer/index.vue'
import Finder from '../../components/finder/index.vue'

const actions = createWorkspace(),
  state = shallowRef(actions.snapshot())
const reduce = ref(appearance().reduce)
const narrow = ref(typeof window !== 'undefined' && window.innerWidth <= 740),
  rail = ref(!narrow.value),
  finder = ref(false),
  copied = ref(-1)
const thread = ref<HTMLDivElement>()
const code = computed(() => state.value.mode === 'code'),
  drawer = computed(() => narrow.value && rail.value)
let copyTimer: ReturnType<typeof setTimeout> | undefined
const abort = new AbortController()
let dispose: () => void
onMounted(() => {
  actions.subscribe(() => {
    state.value = actions.snapshot()
  })
  dispose = observeAppearance((prefs) => {
    reduce.value = prefs.reduce
  })
  const query = matchMedia('(max-width:740px)')
  query.addEventListener(
    'change',
    () => {
      narrow.value = query.matches
      rail.value = !query.matches
    },
    { signal: abort.signal },
  )
  window.addEventListener(
    'keydown',
    (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        finder.value = true
      }
      if (
        e.key === 'Escape' &&
        !e.defaultPrevented &&
        drawer.value &&
        !document.querySelector('[role=dialog],[role=menu]')
      )
        dismissDrawer()
    },
    { signal: abort.signal },
  )
})
onBeforeUnmount(() => {
  abort.abort()
  clearTimeout(copyTimer)
  dispose?.()
  actions.dispose()
})
watch(
  () => state.value.session,
  () => {
    if (thread.value) thread.value.scrollTop = thread.value.scrollHeight
  },
  { flush: 'post' },
)
function dismissDrawer() {
  rail.value = false
  document.getElementById('toggle-sidebar')?.focus()
}
function enterProject(name?: string) {
  actions.project(name)
  if (narrow.value) rail.value = false
  focusInput()
}
function pick(item?: Session) {
  if (item) actions.restore(item)
  else actions.fresh()
  finder.value = false
  if (narrow.value) rail.value = false
  focusInput()
}
function switchApp(value: string) {
  actions.change(value === 'code' ? 'code' : 'chat')
  if (narrow.value) rail.value = false
}
async function copyReply(text: string, index: number) {
  if (await copy(text, actions)) {
    copied.value = index
    clearTimeout(copyTimer)
    copyTimer = setTimeout(() => (copied.value = -1), 1350)
  }
}
function fill(text: string) {
  actions.edit({ ...state.value.draft, text })
  focusInput()
}
</script>
<template>
  <div
    class="yi-conversation relative flex h-dvh overflow-hidden bg-background text-sm text-foreground antialiased"
  >
    <IconTooltip />
    <div class="absolute top-0 left-0 z-40 flex h-12 items-center gap-1 px-2">
      <Button
        variant="ghost"
        size="icon-sm"
        id="toggle-sidebar"
        :class="iconButton"
        aria-label="侧栏"
        :aria-expanded="rail"
        :data-tip="rail ? '收起侧栏' : '展开侧栏'"
        @click="rail = !rail"
        ><PanelLeft aria-hidden="true" class="size-[17px]"
      /></Button>
      <DropdownMenu
        ><DropdownMenuTrigger
          id="application-menu"
          aria-label="切换应用"
          data-tip="在 ChatGPT 和 Codex 之间切换"
          class="flex h-8 cursor-pointer items-center gap-1 rounded-lg px-1.5 text-[14px] font-semibold tracking-tight hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
        >
          {{ code ? 'Codex' : 'ChatGPT'
          }}<ChevronsUpDown aria-hidden="true" class="size-3.5 text-muted-foreground"
        /></DropdownMenuTrigger>
        <DropdownMenuContent :class="menuPanel"
          ><DropdownMenuRadioGroup
            :model-value="code ? 'code' : 'chat'"
            @update:model-value="switchApp(String($event))"
          >
            <DropdownMenuRadioItem value="chat" :class="itemClass" data-tip="切换至对话和工作"
              ><MessageSquare aria-hidden="true" />ChatGPT</DropdownMenuRadioItem
            >
            <DropdownMenuRadioItem value="code" :class="itemClass" data-tip="切换至代码工作台"
              ><SquareTerminal aria-hidden="true" />Codex</DropdownMenuRadioItem
            >
          </DropdownMenuRadioGroup></DropdownMenuContent
        ></DropdownMenu
      >
    </div>
    <Button
      v-if="drawer"
      variant="ghost"
      aria-label="关闭侧栏遮罩"
      data-tip="收起侧栏"
      class="fixed inset-0 z-20 h-full w-full rounded-none bg-[var(--yi-scrim)] hover:bg-[var(--yi-scrim)] dark:hover:bg-[var(--yi-scrim)]"
      @click="dismissDrawer"
    />
    <AnimatePresence :initial="false">
      <motion.aside
        v-if="rail"
        aria-label="工作台导航"
        class="sidebar z-30 shrink-0 overflow-hidden border-r border-border/55 bg-muted pt-12"
        :class="narrow ? 'fixed inset-y-0 left-0 shadow-xl' : 'relative'"
        :initial="{ width: 0 }"
        :animate="{ width: 248 }"
        :exit="{ width: 0 }"
        :transition="curve(reduce, 0.23)"
      >
        <Recents
          :key="String(code)"
          :state="state"
          :actions="actions"
          :reduce="reduce"
          @find="finder = true"
          @pick="pick"
          @project="enterProject"
        />
      </motion.aside>
    </AnimatePresence>
    <main :inert="drawer" class="flex min-w-0 flex-1 flex-col">
      <header
        class="relative flex min-h-12 shrink-0 items-center justify-end gap-1 px-3"
        :class="!rail ? 'pl-36' : ''"
      >
        <Button
          v-if="!rail"
          variant="ghost"
          :class="iconButton"
          aria-label="新建任务"
          data-tip="新建任务"
          @click="pick()"
          ><SquarePen aria-hidden="true"
        /></Button>
        <Button
          v-if="!code"
          variant="ghost"
          :class="iconButton + ' aria-pressed:bg-[var(--yi-accent-soft)]'"
          :aria-pressed="state.temporary"
          :data-tip="state.temporary ? '退出临时对话' : '临时对话不保留历史'"
          aria-label="临时对话"
          @click="actions.toggleTemporary"
        >
          <motion.span :animate="{ rotate: state.temporary ? -20 : 0 }" :transition="curve(reduce)">
            <MessageCircleDashed aria-hidden="true" />
          </motion.span>
        </Button>
        <Usage :reduce="reduce" />
      </header>
      <motion.div
        v-if="state.project"
        :key="state.project"
        class="mb-1 flex justify-center"
        :initial="reduce ? false : { opacity: 0, y: -3 }"
        :animate="{ opacity: 1, y: 0 }"
        :transition="curve(reduce)"
      >
        <Button
          variant="ghost"
          size="sm"
          class="h-7 gap-1.5 rounded-full bg-muted px-3 font-medium hover:bg-accent dark:hover:bg-accent"
          aria-label="退出项目"
          :data-tip="'退出“' + state.project + '”，返回全部任务'"
          @click="enterProject()"
        >
          <FolderOpen class="size-3.5" aria-hidden="true" />{{ state.project
          }}<X class="size-3.5" aria-hidden="true" />
        </Button>
      </motion.div>
      <div ref="thread" class="min-h-0 flex-1 overflow-y-auto">
        <div
          class="mx-auto flex min-h-full w-full max-w-[790px] flex-col px-3 sm:px-6"
          :class="!state.session ? 'justify-center pb-[7vh]' : ''"
        >
          <section v-if="state.session" aria-label="任务消息" class="space-y-6 py-6">
            <h1 class="sr-only">{{ state.session.title }}</h1>
            <motion.article
              v-for="({ text, role }, i) in state.session.messages"
              :key="state.session.id + i"
              :initial="reduce ? false : { opacity: 0.2, y: 6 }"
              :animate="{ opacity: 1, y: 0 }"
              :transition="curve(reduce)"
              :class="
                role === 'user'
                  ? 'ml-auto w-fit max-w-[85%] rounded-[var(--yi-radius-bubble)] bg-muted px-4 py-2.5'
                  : ''
              "
            >
              <p class="text-[15px] leading-[1.65] whitespace-pre-wrap wrap-anywhere">{{ text }}</p>
              <Button
                v-if="role === 'assistant'"
                variant="ghost"
                :class="iconButton + ' mt-1 text-muted-foreground'"
                aria-label="复制回复"
                :data-tip="copied === i ? '已复制' : '复制回复'"
                @click="copyReply(text, i)"
                ><Check v-if="copied === i" aria-hidden="true" /><Copy v-else aria-hidden="true"
              /></Button>
            </motion.article>
          </section>
          <motion.h1
            v-else
            :key="state.mode + state.temporary"
            class="mb-6 text-center text-[26px] leading-tight font-medium tracking-tight sm:text-[29px]"
            :initial="reduce ? false : { opacity: 0.35, y: 4 }"
            :animate="{ opacity: 1, y: 0 }"
            :transition="curve(reduce)"
            >{{ state.temporary ? '临时对话' : modes[state.mode].title }}</motion.h1
          >
          <div
            class="w-full min-w-0"
            :class="state.session ? 'sticky bottom-0 mt-auto bg-background pt-2 pb-4' : ''"
          >
            <div v-if="!code && !state.temporary" class="mb-3 flex justify-center">
              <ModeSwitch :value="state.mode" :reduce="reduce" @change="actions.change" />
            </div>
            <Context :key="state.mode" :state="state" :actions="actions" :reduce="reduce" />
            <Composer :state="state" :actions="actions" :reduce="reduce" />
          </div>
          <div v-if="!state.session" class="mt-4 flex flex-wrap justify-center gap-1">
            <Button
              v-for="(name, i) in modes[state.mode].tasks"
              variant="ghost"
              size="sm"
              :key="name"
              class="h-8 gap-1.5 rounded-full px-3 text-xs font-normal text-muted-foreground"
              :data-tip="'将“' + name + '”填入输入框'"
              @click="fill(name)"
              ><component
                :is="[Lightbulb, NotepadText, ListChecks][i]"
                aria-hidden="true"
                class="size-[15px]"
              />{{ name }}</Button
            >
          </div>
        </div>
      </div>
      <p class="shrink-0 px-3 pb-2 text-center text-[11px] text-muted-foreground">
        {{ state.temporary ? '当前对话不会写入历史' : '本地演示 · 附件仅记录文件名' }}
      </p>
    </main>
    <Finder
      v-if="finder"
      :open="finder"
      @change="finder = $event"
      @pick="pick"
      :items="recent(state)"
      :reduce="reduce"
    />
  </div>
</template>
