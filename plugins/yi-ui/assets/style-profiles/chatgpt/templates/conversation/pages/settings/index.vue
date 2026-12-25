<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { motion } from 'motion-v'
import { ArrowLeft, SunMoon, Sparkles, Trash2 } from '@lucide/vue'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog'
import { Separator } from '@/components/ui/separator'
import IconTooltip from '../../components/icon-tooltip/index.vue'
import ChoiceMenu from '../../components/choice-menu/index.vue'
import Status from '../../components/status/index.vue'
import { idle, clearHistory } from '../../workspace'
import {
  appearance,
  observeAppearance,
  curve,
  iconButton,
  saveAppearance,
  themes,
  motions,
} from '../../appearance'
const prefs = ref(appearance()),
  feedback = ref(idle),
  confirm = ref(false)
let dispose: () => void
onMounted(() => {
  dispose = observeAppearance((v) => {
    prefs.value = v
  })
})
onBeforeUnmount(() => dispose?.())
function set(key: 'theme' | 'motion', value: string) {
  if (!saveAppearance({ ...prefs.value, [key]: value })) {
    feedback.value = { kind: 'error', text: '当前浏览器无法保存设置，已保留原设置' }
    return
  }
  window.dispatchEvent(new Event('yi-appearance'))
  feedback.value = { kind: 'success', text: '设置已保存' }
}
function clear() {
  confirm.value = false
  feedback.value = clearHistory()
    ? { kind: 'success', text: '本地历史已清除' }
    : { kind: 'error', text: '无法清除本地历史，请重试' }
}
</script>
<template>
  <main class="yi-conversation min-h-dvh bg-background px-4 py-3 text-sm">
    <IconTooltip />
    <a href="../workspace/" aria-label="返回工作台" data-tip="返回工作台" :class="iconButton"
      ><ArrowLeft class="size-4" aria-hidden="true"
    /></a>
    <motion.section
      class="mx-auto mt-[9vh] max-w-[610px]"
      :initial="prefs.reduce ? false : { y: 6, opacity: 0 }"
      :animate="{ y: 0, opacity: 1 }"
      :transition="curve(prefs.reduce, 0.22)"
    >
      <div class="mb-7 flex items-center justify-between gap-3">
        <h1 class="shrink-0 text-[24px] font-semibold tracking-tight">工作台设置</h1>
        <Status :state="feedback" :reduce="prefs.reduce" />
      </div>
      <h2 class="mb-1 text-[13px] text-muted-foreground">外观</h2>
      <div class="flex min-h-14 items-center gap-2">
        <SunMoon class="size-4" aria-hidden="true" /><span class="mr-auto">颜色主题</span
        ><ChoiceMenu
          name="颜色主题"
          id="theme"
          :items="themes"
          :value="prefs.theme"
          @change="set('theme', $event)"
          :reduce="prefs.reduce"
        />
      </div>
      <Separator />
      <div class="flex min-h-14 items-center gap-2">
        <Sparkles class="size-4" aria-hidden="true" /><span class="mr-auto">动效</span
        ><ChoiceMenu
          name="动效"
          id="motion"
          :items="motions"
          :value="prefs.motion"
          @change="set('motion', $event)"
          :reduce="prefs.reduce"
        />
      </div>
      <h2 class="mt-8 mb-3 text-[13px] text-muted-foreground">数据控制</h2>
      <div class="flex items-center justify-between gap-2">
        <span>删除此浏览器中的所有任务及消息</span
        ><Button
          variant="outline"
          class="rounded-full text-destructive hover:bg-destructive/10 hover:text-destructive"
          data-tip="清除本地历史"
          @click="confirm = true"
          ><Trash2 aria-hidden="true" />清除历史</Button
        >
      </div>
      <Dialog v-model:open="confirm">
        <DialogContent
          class="rounded-[var(--yi-radius-dialog)] p-5 sm:max-w-[410px]"
          :show-close-button="false"
        >
          <DialogTitle>清除本地演示历史？</DialogTitle>
          <DialogDescription>当前浏览器中的任务和消息将永久删除。此操作无法撤销。</DialogDescription>
          <div class="flex justify-end gap-2">
            <Button autofocus variant="outline" class="rounded-full" @click="confirm = false"
              >取消</Button
            ><Button
              class="rounded-full bg-destructive text-[var(--yi-canvas)] hover:bg-destructive/85"
              @click="clear"
              >确认清除</Button
            >
          </div>
        </DialogContent></Dialog
      ></motion.section
    >
  </main>
</template>
