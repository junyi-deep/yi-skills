<script setup lang="ts">
import { motion } from 'motion-v'
import {
  FolderClosed,
  Search,
  Plus,
  PanelLeft,
  Moon,
  Sun,
  Settings2,
  ChevronDown,
  ArrowUpRight,
  Shapes,
  FileText,
  Presentation,
  PanelsTopLeft,
} from '@lucide/vue'
import { Button, buttonVariants } from '@/components/ui/button'
import { Collapsible, CollapsibleTrigger, CollapsibleContent } from '@/components/ui/collapsible'
import { Separator } from '@/components/ui/separator'
import { drafts, spring, instant, iconClass, projects, navClass, serif, type View } from '../../desk'
import ThreadList from '../thread-list/index.vue'
import Catalog from '../catalog/index.vue'
const draftIcons = [FileText, Presentation, PanelsTopLeft]
defineProps<View>()
</script>
<template>
  <motion.aside
    :initial="false"
    :animate="{ width: s.rail ? 258 : 0, opacity: s.rail ? 1 : 0 }"
    :transition="s.reduced ? instant : spring"
    :class="[
      'rail h-full shrink-0 overflow-hidden bg-[var(--yi-rail)]',
      s.mobile ? 'fixed inset-y-0 left-0 z-30 shadow-lg' : '',
    ]"
    aria-label="工作区导航"
    :aria-hidden="!s.rail"
    :inert="!s.rail"
  >
    <div class="flex h-full w-[258px] flex-col border-r border-border px-2.5 pb-2">
      <div class="flex h-[54px] shrink-0 items-center justify-between px-2">
        <span :class="serif + ' text-[22px] font-semibold tracking-tight'">Claude</span>
        <Button
          variant="ghost"
          :class="iconClass"
          aria-label="侧栏"
          :aria-expanded="s.rail"
          data-tip="收起侧栏"
          @click="desk.patch({ rail: false })"
          ><PanelLeft aria-hidden="true"
        /></Button>
      </div>
      <Button variant="ghost" :class="navClass" data-tip="新建会话" @click="desk.open()"
        ><span
          class="grid size-[18px] place-items-center rounded-full bg-primary text-primary-foreground"
          ><Plus aria-hidden="true" class="size-3.5" /></span
        >新建会话</Button
      >
      <div class="min-h-0 flex-1 overflow-y-auto pt-4">
        <Collapsible
          :open="s.creating"
          @update:open="(creating) => desk.patch({ creating })"
          class="mb-3"
        >
          <CollapsibleTrigger as-child
            ><Button
              variant="ghost"
              :class="[navClass, 'group']"
              :data-tip="s.creating ? '收起创建选项' : '创建文档、演示稿或网页'"
              ><Shapes aria-hidden="true" />创建<ChevronDown
                aria-hidden="true"
                class="ml-auto size-3.5 transition-transform group-aria-expanded:rotate-180" /></Button
          ></CollapsibleTrigger>
          <CollapsibleContent class="pl-4">
            <Button
              v-for="([label, draft], i) in drafts"
              :key="label"
              variant="ghost"
              :class="navClass"
              :data-tip="'起草' + label + '任务'"
              @click="desk.createDraft(draft)"
              ><component :is="draftIcons[i]" aria-hidden="true" />{{ label }}</Button
            >
          </CollapsibleContent></Collapsible
        >
        <ThreadList :s="s" :desk="desk" pinned />
        <ThreadList :s="s" :desk="desk" />
        <Collapsible :open="s.projectOpen" @update:open="(projectOpen) => desk.patch({ projectOpen })">
          <CollapsibleTrigger
            class="group flex h-8 w-full items-center gap-1 rounded-md px-2.5 text-xs font-medium text-muted-foreground hover:bg-accent pointer-coarse:h-11"
            :data-tip="s.projectOpen ? '收起项目' : '展开项目'"
            >项目<ChevronDown
              aria-hidden="true"
              class="size-3 transition-transform group-aria-[expanded=false]:-rotate-90"
          /></CollapsibleTrigger>
          <CollapsibleContent
            ><Button
              v-for="name in projects"
              :key="name"
              :class="[
                navClass,
                'item relative',
                !s.active && s.project === name ? 'current bg-[var(--yi-accent-soft)]' : '',
              ]"
              :aria-pressed="!s.active && s.project === name"
              :data-topic="name"
              :data-tip="'打开项目：' + name"
              variant="ghost"
              @click="desk.open(null, name)"
              ><FolderClosed aria-hidden="true" />{{ name }}</Button
            ></CollapsibleContent
          >
        </Collapsible>
        <Catalog :s="s" :desk="desk" />
      </div>
      <Button
        variant="ghost"
        :class="navClass"
        data-tip="搜索会话（Ctrl 或 ⌘ + K）"
        @click="desk.patch({ search: true, query: '', selected: -1 })"
        ><Search aria-hidden="true" />搜索会话<kbd
          aria-hidden="true"
          class="ml-auto text-xs text-muted-foreground"
          >⌘ K</kbd
        ></Button
      >
      <a
        href="../components/"
        :class="buttonVariants({ variant: 'ghost', class: navClass })"
        data-tip="打开组件预览"
        ><Settings2 aria-hidden="true" />组件预览<ArrowUpRight
          class="ml-auto size-3.5"
          aria-hidden="true"
      /></a>
      <Separator class="my-2" />
      <div class="flex items-center gap-2 px-2 pb-1 text-sm">
        <span
          class="grid size-8 place-items-center rounded-full bg-foreground text-xs font-semibold text-background"
          >J</span
        >
        <div class="grid flex-1">
          <b class="font-medium">Junyi</b><small class="text-muted-foreground">本地演示</small>
        </div>
        <Button
          id="theme"
          variant="ghost"
          aria-label="深色主题"
          :data-tip="s.dark ? '切换浅色主题' : '切换深色主题'"
          :aria-pressed="s.dark"
          :class="iconClass"
          @click="desk.toggleTheme()"
          ><Sun v-if="s.dark" aria-hidden="true" /><Moon v-else aria-hidden="true"
        /></Button>
      </div>
    </div>
  </motion.aside>
</template>
