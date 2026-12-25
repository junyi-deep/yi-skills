<script setup lang="ts">
import { motion } from 'motion-v'
import { X } from '@lucide/vue'
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog'
import { Button, buttonVariants } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  actionClass,
  iconClass,
  dialogClass,
  navClass,
  entrance,
  focusLater,
  type View,
} from '../../desk'
const props = defineProps<View>()
function close() {
  if (props.s.reset) focusLater('reset-open')
  props.desk.patch({ menu: false, command: false, reset: false })
}
</script>
<template>
  <Dialog
    :open="s.command || s.menu || s.reset"
    @update:open="
      (open) => {
        if (!open) close()
      }
    "
  >
    <DialogContent
      :class="dialogClass + ' p-5'"
      :show-close-button="false"
      @open-auto-focus="
        (e) => {
          if (!s.menu) {
            e.preventDefault()
            focusLater(s.reset ? 'cancel-reset' : 'command-query')
          }
        }
      "
    >
      <motion.div
        :initial="entrance(s.reduced)"
        :animate="{ opacity: 1, y: 0 }"
        :transition="{ duration: s.reduced ? 0 : 0.16 }"
        class="grid gap-3"
      >
        <div class="flex items-center justify-between">
          <DialogTitle>{{ s.reset ? '重置工作区设置' : s.menu ? '章节' : '查找章节' }}</DialogTitle>
          <Button
            v-if="!s.reset"
            variant="ghost"
            aria-label="关闭"
            data-tip="关闭"
            :class="iconClass"
            @click="close"
            ><X aria-hidden="true"
          /></Button>
        </div>
        <template v-if="s.reset"
          ><DialogDescription>示例工作区将恢复默认名称和布局。</DialogDescription>
          <div class="flex justify-end gap-2">
            <Button variant="outline" id="cancel-reset" :class="actionClass" @click="close">取消</Button
            ><Button :class="actionClass" @click="desk.resetWorkspace">确认重置</Button>
          </div></template
        >
        <template v-else>
          <div v-if="s.command" class="flex gap-2">
            <Input
              autocomplete="off"
              type="search"
              id="command-query"
              aria-label="搜索章节"
              placeholder="搜索章节"
              :model-value="s.query"
              @update:model-value="(v) => desk.patch({ query: String(v), selected: -1 })"
              @keydown="desk.navigateResults($event)"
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
                  focusLater('command-query')
                }
              "
              ><X aria-hidden="true"
            /></Button>
          </div>
          <nav>
            <a
              v-for="([id, name], i) in desk.matches()"
              :key="id"
              :id="'result-' + i"
              :class="
                buttonVariants({
                  variant: 'ghost',
                  class: navClass + (s.selected === i ? ' bg-accent' : ''),
                })
              "
              :href="'#' + id"
              @click="close"
              >{{ name }}</a
            >
            <p v-if="!desk.matches().length">没有匹配的章节。</p>
          </nav></template
        >
      </motion.div></DialogContent
    ></Dialog
  >
</template>
