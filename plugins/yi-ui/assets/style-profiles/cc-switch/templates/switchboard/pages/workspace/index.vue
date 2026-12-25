<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, ref } from 'vue'
import {
  ArrowRightLeft,
  ArrowUpWideNarrow,
  CircleCheck,
  LoaderCircle,
  Info,
  Plus,
  Search,
  SearchX,
  Server,
  ShieldCheck,
  X,
} from '@lucide/vue'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  addProvider,
  apps,
  checkProvider,
  createState,
  describeMode,
  modes,
  tones,
  validationError,
  visibleRows,
  type AppId,
  type Mode,
  type Provider,
  type Workspace,
} from '../../catalog'
import AppSwitcher from '../../components/app-switcher/index.vue'
import ModePicker from '../../components/mode-picker/index.vue'
import ProviderCard from '../../components/provider-card/index.vue'

const state = ref(createState())
const app = ref<AppId>('claude')
const query = ref('')
const sorted = ref(false)
const open = ref('')
const adding = ref(false)
const draft = ref('')
const error = ref('')
const root = ref<HTMLElement>()
const notices = ref<Record<AppId, string>>({ claude: '', codex: '', dsh: '' })
const timers = new Set<number>()
const desk = computed(() => state.value[app.value])
const current = computed(() => apps.find((item) => item.id === app.value)!)
const rows = computed(() => visibleRows(desk.value, query.value, sorted.value))
const healthy = computed(() => desk.value.rows.filter((item) => item.latency !== null).length)
const sortHint = computed(() => (sorted.value ? '恢复默认顺序' : '按连接耗时从低到高排列'))
const addHint = computed(() => (adding.value ? '取消新增' : '新增演示供应商'))

onBeforeUnmount(() => timers.forEach((timer) => window.clearTimeout(timer)))

function update(transform: (desk: Workspace) => Workspace, notice: string, target = app.value) {
  state.value[target] = transform(state.value[target])
  notices.value[target] = notice
}
function chooseApp(id: AppId) {
  if (id === app.value) return
  app.value = id
  open.value = ''
  query.value = ''
  adding.value = false
  draft.value = ''
  error.value = ''
}
function chooseMode(mode: Mode) {
  update((d) => ({ ...d, mode }), '已切换到' + modes.find((m) => m.id === mode)!.label + '模式')
}
function check(row: Provider) {
  const target = app.value
  update((d) => checkProvider(d, row.id, true), '正在检测' + row.label)
  const id = window.setTimeout(() => {
    timers.delete(id)
    update((d) => checkProvider(d, row.id, false), row.label + '连接正常', target)
  }, 850)
  timers.add(id)
}
function focus(selector: string) {
  nextTick(() => root.value?.querySelector<HTMLElement>(selector)?.focus())
}
function closeForm() {
  adding.value = false
  draft.value = ''
  error.value = ''
  focus('[data-action="add"]')
}
function toggleForm() {
  if (adding.value) return closeForm()
  adding.value = true
  focus('#add-provider input')
}
function save() {
  error.value = validationError(desk.value, draft.value)
  if (error.value) {
    focus('#add-provider input')
    return
  }
  update((d) => addProvider(d, draft.value.trim()), '已添加' + draft.value.trim())
  query.value = ''
  closeForm()
}
function resetSearch() {
  query.value = ''
  focus('[aria-label="搜索供应商"]')
}
function enable(row: Provider) {
  update((d) => ({ ...d, selected: row.id }), '已启用' + row.label)
}
</script>
<template>
  <div
    ref="root"
    data-cc-switch=""
    class="flex min-h-dvh flex-col bg-background text-sm text-foreground md:flex-row"
  >
    <aside
      class="flex flex-col gap-3 px-3 pt-3 md:w-52 md:shrink-0 md:border-r md:border-border md:bg-[var(--yi-rail)] md:p-3"
    >
      <div class="hidden items-center gap-2 px-2 py-3 text-base font-semibold tracking-tight md:flex">
        <span class="grid size-7 place-items-center rounded-lg bg-primary text-primary-foreground"
          ><ArrowRightLeft aria-hidden="true" class="size-4" /></span
        >切换台
      </div>
      <p class="hidden px-2 pt-3 text-xs text-muted-foreground md:block">应用</p>
      <AppSwitcher :active="app" @choose="chooseApp" />
      <p
        class="mt-auto hidden items-center gap-2 border-t border-border px-2 pt-3 text-xs text-muted-foreground md:flex"
      >
        <ShieldCheck aria-hidden="true" class="size-4" />仅在当前页面生效
      </p>
    </aside>
    <main class="min-w-0 flex-1">
      <div class="mx-auto max-w-[1080px] px-3 py-4 sm:px-6 lg:p-8">
        <header class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h1 class="flex min-w-0 items-center gap-2 text-lg font-semibold tracking-tight">
            {{ current.label
            }}<Badge variant="outline" class="text-xs font-normal text-muted-foreground">本地演示</Badge>
          </h1>
          <ModePicker :active="desk.mode" @choose="chooseMode" />
        </header>
        <p class="mt-2 flex items-center gap-1.5 text-xs leading-5 text-muted-foreground">
          <Info class="size-3.5 shrink-0" :class="tones[desk.mode].text" aria-hidden="true" /><span
            class="break-all"
            >{{ describeMode(desk) }}</span
          >
        </p>
        <div class="mt-5 flex flex-wrap items-center gap-2 border-t border-border pt-5">
          <h2 id="provider-title" class="mr-auto flex items-center gap-2 text-base font-semibold">
            供应商<Badge variant="secondary" class="rounded-full tabular-nums">{{ desk.rows.length }}</Badge>
          </h2>
          <div class="relative order-last w-full min-w-0 sm:order-none sm:w-48">
            <Search
              class="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              class="h-9 rounded-lg bg-card pl-8 pr-9 text-sm pointer-coarse:h-11"
              placeholder="搜索供应商"
              aria-label="搜索供应商"
              v-model="query"
              @keydown.esc="!$event.isComposing && resetSearch()"
            />
            <Button
              v-if="query"
              type="button"
              data-tip="清空搜索"
              aria-label="清空搜索"
              variant="ghost"
              class="absolute right-0 top-1/2 size-8 -translate-y-1/2 p-0 text-muted-foreground pointer-coarse:size-11"
              @click="resetSearch"
              ><X aria-hidden="true"
            /></Button>
          </div>
          <Button
            type="button"
            variant="ghost"
            :data-tip="sortHint"
            :aria-label="sortHint"
            :aria-pressed="sorted"
            class="size-9 p-0 text-muted-foreground aria-pressed:bg-[var(--yi-accent-soft)] aria-pressed:text-primary pointer-coarse:size-11"
            @click="sorted = !sorted"
            ><ArrowUpWideNarrow aria-hidden="true"
          /></Button>
          <Button
            type="button"
            data-action="add"
            class="h-9 rounded-lg px-3 font-medium hover:brightness-95 pointer-coarse:min-h-11"
            :data-tip="addHint"
            :aria-label="addHint"
            aria-controls="add-provider"
            :aria-expanded="adding"
            @click="toggleForm"
            ><component :is="adding ? X : Plus" aria-hidden="true" />{{ adding ? '收起' : '新增' }}</Button
          >
        </div>
        <form
          id="add-provider"
          :hidden="!adding"
          class="mt-4 rounded-xl border border-border bg-[var(--yi-rail)] p-3"
          @submit.prevent="save"
          @keydown.esc="!$event.isComposing && closeForm()"
        >
          <div class="flex flex-wrap items-center gap-2">
            <Input
              :maxlength="32"
              class="h-9 w-full flex-auto bg-card text-sm sm:w-auto pointer-coarse:h-11"
              placeholder="供应商名称"
              aria-label="供应商名称"
              :aria-invalid="!!error"
              :aria-describedby="error ? 'provider-error' : undefined"
              v-model="draft"
              @input="error = ''"
            />
            <Button
              type="button"
              class="h-9 rounded-lg pointer-coarse:min-h-11"
              variant="ghost"
              @click="closeForm"
              >取消</Button
            >
            <Button type="submit" class="h-9 rounded-lg pointer-coarse:min-h-11">保存</Button>
          </div>
          <p v-if="error" id="provider-error" class="mt-1 text-xs text-destructive" role="alert">
            {{ error }}
          </p>
        </form>
        <section aria-labelledby="provider-title" class="mt-4 grid gap-3">
          <ProviderCard
            v-for="row in rows"
            :key="row.id"
            :row="row"
            :mode="desk.mode"
            :active="row.id === desk.selected"
            :open="open === row.id"
            @expand="open = open === row.id ? '' : row.id"
            @check="check(row)"
            @choose="enable(row)"
          />
          <div
            v-if="!rows.length"
            class="grid justify-items-center gap-3 rounded-xl border border-dashed border-border p-8 text-center text-muted-foreground"
          >
            <SearchX aria-hidden="true" />
            <p>没有匹配的供应商</p>
            <Button
              type="button"
              variant="outline"
              class="h-9 rounded-lg pointer-coarse:min-h-11"
              @click="resetSearch"
              >清空筛选</Button
            >
          </div>
        </section>
        <footer class="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
          <p class="flex min-w-0 items-center gap-1.5 break-all">
            <Server class="size-3.5" aria-hidden="true" />{{ healthy }} / {{ desk.rows.length }} 可用
          </p>
          <p role="status" class="flex min-w-0 items-center gap-1.5 break-all">
            <LoaderCircle
              v-if="notices[app].startsWith('正在检测')"
              class="size-3.5 shrink-0 motion-safe:animate-spin"
              aria-hidden="true"
            />
            <CircleCheck v-else-if="notices[app]" class="size-3.5 shrink-0" aria-hidden="true" />{{
              notices[app]
            }}
          </p>
        </footer>
      </div>
    </main>
  </div>
</template>
