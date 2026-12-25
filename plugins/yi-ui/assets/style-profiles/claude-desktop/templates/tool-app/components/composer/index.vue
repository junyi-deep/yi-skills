<script setup lang="ts">
import { motion, AnimatePresence } from 'motion-v'
import { ArrowUp, Square, Plus, Paperclip, X, FileText, FolderClosed } from '@lucide/vue'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu'
import { iconClass, menuClass, projects, spring, instant, type View } from '../../desk'
import OptionMenu from '../option-menu/index.vue'
import Feedback from '../feedback/index.vue'
const props = defineProps<View>()
function send(e: KeyboardEvent) {
  if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) {
    e.preventDefault()
    if (!props.s.pending) props.desk.submit()
  }
}
function upload() {
  document.getElementById('attach')?.click()
}
function attach(e: Event) {
  const input = e.target as HTMLInputElement
  props.desk.attach(input.files)
  input.value = ''
}
</script>
<template>
  <motion.div
    :layout="s.reduced ? false : 'position'"
    :transition="s.reduced ? instant : spring"
    class="composer rounded-[var(--yi-radius-composer)] border border-border bg-card p-2.5 shadow-[var(--yi-shadow-input)] focus-within:outline-2 focus-within:outline-ring"
  >
    <div class="flex flex-wrap gap-1">
      <AnimatePresence :initial="false"
        ><motion.div
          v-for="name in s.files"
          :key="name"
          :initial="s.reduced ? false : { opacity: 0, y: 3 }"
          :animate="{ opacity: 1, y: 0 }"
          :exit="{ opacity: 0 }"
          :transition="{ duration: s.reduced ? 0 : 0.14 }"
          class="mb-2 flex max-w-full items-center gap-2 rounded-lg border border-border pl-2 text-xs"
        >
          <Paperclip class="size-3.5" aria-hidden="true" /><span class="truncate">{{ name }}</span>
          <Button
            variant="ghost"
            :class="iconClass"
            :aria-label="'移除附件 ' + name"
            :data-tip="'移除附件 ' + name"
            @click="desk.patch({ files: s.files.filter((f) => f !== name) })"
            ><X aria-hidden="true" /></Button></motion.div
      ></AnimatePresence>
    </div>
    <Textarea
      id="prompt"
      aria-label="输入消息"
      :model-value="s.draft"
      placeholder="今天想做什么？"
      :rows="2"
      class="max-h-[min(30dvh,230px)] min-h-14 resize-none rounded-none border-0 bg-transparent px-2 pt-1 text-base! leading-6 shadow-none focus-visible:ring-0 dark:bg-transparent"
      @update:model-value="(v) => desk.patch({ draft: String(v) })"
      @keydown="send" />
    <div class="flex items-center gap-1">
      <Input type="file" id="attach" multiple class="hidden" aria-label="选择附件" @change="attach" />
      <DropdownMenu>
        <DropdownMenuTrigger as-child
          ><Button
            variant="ghost"
            :class="iconClass + ' rounded-full'"
            aria-label="添加"
            data-tip="添加附件或切换项目"
            ><Plus aria-hidden="true" class="size-[19px]" /></Button
        ></DropdownMenuTrigger>
        <DropdownMenuContent :class="menuClass" side="top">
          <DropdownMenuItem data-tip="只读取所选文件名" @select="upload"
            ><FileText aria-hidden="true" />添加文件或照片</DropdownMenuItem
          >
          <DropdownMenuSeparator />
          <DropdownMenuItem
            v-for="p in projects"
            :key="p"
            :data-tip="'切换到' + p"
            @select="desk.patch({ project: p })"
            ><FolderClosed aria-hidden="true" />{{ p }}</DropdownMenuItem
          >
        </DropdownMenuContent></DropdownMenu
      >
      <div class="ml-auto flex min-w-0 items-center gap-1">
        <Feedback id="feedback" :value="s.notice" :reduced="s.reduced" />
        <OptionMenu :desk="desk" :s="s" />
        <Button
          class="send size-8 shrink-0 rounded-[10px] bg-primary px-0 text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-40 pointer-coarse:size-11"
          :disabled="!s.pending && !s.draft.trim() && !s.files.length"
          :aria-label="s.pending ? '停止回复' : '发送'"
          :data-tip="s.pending ? '停止回复' : '发送消息（Enter）'"
          @click="desk.submit()"
        >
          <motion.span
            :key="String(s.pending)"
            :initial="s.reduced ? false : { opacity: 0.3, scale: 0.7, rotate: -18 }"
            :animate="{ opacity: 1, scale: 1, rotate: 0 }"
            :transition="s.reduced ? instant : spring"
            ><Square v-if="s.pending" class="size-3.5 fill-current" aria-hidden="true" /><ArrowUp
              v-else
              aria-hidden="true"
              class="size-[19px]"
          /></motion.span>
        </Button>
      </div></div
  ></motion.div>
</template>
