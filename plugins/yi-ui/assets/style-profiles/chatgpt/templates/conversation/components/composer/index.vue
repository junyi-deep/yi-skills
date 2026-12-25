<script setup lang="ts">
import { ref, computed } from 'vue'
import { motion, AnimatePresence } from 'motion-v'
import { ArrowUp, FileText, Plus, Square, X, Paperclip, Image } from '@lucide/vue'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Input } from '@/components/ui/input'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { curve, focusInput, iconButton, itemClass, menuPanel, models } from '../../appearance'
import type { Workspace, Conversation } from '../../workspace'
import Status from '../status/index.vue'
import ChoiceMenu from '../choice-menu/index.vue'
const props = defineProps<{ state: Workspace; actions: Conversation; reduce: boolean }>()
const expanded = ref(false)
const draft = computed(() => props.state.draft)
const busy = computed(() => props.state.busy)
const ready = computed(() => busy.value || !!draft.value.text.trim() || draft.value.files.length > 0)
function choose(images: boolean) {
  const input = document.getElementById('yi-attachments') as HTMLInputElement
  input.accept = images ? 'image/*' : ''
  input.click()
}
function attach(list?: FileList | null) {
  const incoming = Array.from(list ?? []).map((file) => file.name)
  props.actions.edit({ text: draft.value.text, files: [...new Set(draft.value.files.concat(incoming))] })
  focusInput()
}
function remove(name: string) {
  props.actions.edit({ text: draft.value.text, files: draft.value.files.filter((x) => x !== name) })
  focusInput()
}
function receive(e: Event) {
  const input = e.target as HTMLInputElement
  attach(input.files)
  input.value = ''
}
function submit(e: KeyboardEvent) {
  if (e.key === 'Enter' && !e.shiftKey && !e.isComposing && e.keyCode !== 229) {
    e.preventDefault()
    if (ready.value && !busy.value) props.actions.send()
  }
}
</script>
<template>
  <motion.div
    :layout="reduce ? false : 'position'"
    :transition="curve(reduce, 0.24)"
    class="compose relative w-full rounded-[var(--yi-radius-compact)] border border-border bg-card p-2 shadow-[var(--yi-shadow-composer)] transition-shadow focus-within:outline-2 focus-within:outline-offset-1 focus-within:outline-[var(--yi-focus)]"
    @dragover.prevent
    @drop.prevent="attach($event.dataTransfer?.files)"
  >
    <Input
      id="yi-attachments"
      type="file"
      multiple
      :tabindex="-1"
      class="hidden"
      aria-label="选择附件"
      @input.capture.stop
      @change="receive" />
    <div :class="draft.files.length ? 'flex gap-2 overflow-x-auto px-1 pt-1 pb-2' : ''">
      <AnimatePresence :initial="false">
        <motion.div
          v-for="name in draft.files"
          :key="name"
          :initial="reduce ? false : { opacity: 0, scale: 0.92 }"
          :animate="{ opacity: 1, scale: 1 }"
          :exit="{ opacity: 0, scale: 0.92 }"
          :transition="curve(reduce)"
          class="flex max-w-52 shrink-0 items-center gap-2 rounded-2xl border border-border bg-background py-1.5 pr-1 pl-2"
        >
          <FileText aria-hidden="true" class="size-5 shrink-0" /><span class="truncate text-[13px]">{{
            name
          }}</span>
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            class="rounded-full"
            :aria-label="'移除附件 ' + name"
            data-tip="移除附件"
            @click="remove(name)"
            ><X aria-hidden="true"
          /></Button> </motion.div
      ></AnimatePresence>
    </div>
    <Textarea
      id="chat-prompt"
      :rows="1"
      aria-label="输入任务"
      :placeholder="state.mode === 'code' ? '让 Codex 编写代码或解答问题' : '有问题，尽管问'"
      :model-value="draft.text"
      class="max-h-44 min-h-10 resize-none rounded-none border-none bg-transparent px-3 py-2 text-[15px] leading-6 shadow-none outline-none focus-visible:ring-0 md:text-[15px] dark:bg-transparent"
      @update:model-value="actions.edit({ files: draft.files, text: String($event) })"
      @keydown="submit" />
    <div class="flex items-center justify-between gap-1">
      <DropdownMenu v-model:open="expanded">
        <DropdownMenuTrigger :class="iconButton" aria-label="添加附件" data-tip="添加文件或照片">
          <motion.span :animate="{ rotate: expanded ? 45 : 0 }" :transition="curve(reduce)"
            ><Plus aria-hidden="true" class="size-5" /></motion.span
        ></DropdownMenuTrigger>
        <DropdownMenuContent align="start" side="top" :class="menuPanel">
          <DropdownMenuItem :class="itemClass" data-tip="从本机选择文件" @select="choose(false)"
            ><Paperclip aria-hidden="true" />添加文件</DropdownMenuItem
          >
          <DropdownMenuItem :class="itemClass" data-tip="从本机选择图片" @select="choose(true)"
            ><Image aria-hidden="true" />添加照片</DropdownMenuItem
          >
        </DropdownMenuContent></DropdownMenu
      >
      <div class="ml-auto flex min-w-0 items-center gap-1">
        <Status :state="state.feedback" :reduce="reduce" />
        <ChoiceMenu
          id="reply-style"
          name="思考方式"
          :items="models"
          :value="state.model"
          :reduce="reduce"
          @change="actions.model"
        />
        <Button
          type="button"
          size="icon"
          class="compose-send size-8 rounded-full border-none bg-primary p-0 text-primary-foreground hover:bg-primary/85 aria-disabled:cursor-default aria-disabled:opacity-35"
          :aria-label="busy ? '停止回复' : '发送'"
          :data-tip="busy ? '停止回复' : ready ? '发送（回车）' : '输入任务或添加附件后发送'"
          :aria-disabled="!ready"
          @click="ready && actions.send()"
        >
          <motion.span
            :key="String(busy)"
            :initial="reduce ? false : { scale: 0.55, opacity: 0.5 }"
            :animate="{ scale: 1, opacity: 1 }"
            :transition="curve(reduce)"
          >
            <Square v-if="busy" fill="currentColor" class="size-3" aria-hidden="true" /><ArrowUp
              v-else
              :stroke-width="2.5"
              class="size-5"
              aria-hidden="true"
            /> </motion.span
        ></Button>
      </div></div
  ></motion.div>
</template>
