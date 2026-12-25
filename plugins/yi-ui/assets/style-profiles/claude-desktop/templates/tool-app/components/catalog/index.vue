<script setup lang="ts">
import { motion } from 'motion-v'
import {
  Library,
  Compass,
  MessagesSquare,
  FolderClosed,
  FileText,
  Presentation,
  PanelsTopLeft,
  X,
  ArrowUpRight,
} from '@lucide/vue'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import {
  navClass,
  railItem,
  iconClass,
  dialogClass,
  drafts,
  projects,
  entrance,
  type View,
} from '../../desk'
const icons = [FileText, Presentation, PanelsTopLeft]
const props = defineProps<View>()
function close() {
  props.desk.patch({ catalog: null })
}
</script>
<template>
  <div class="mt-3">
    <Button
      variant="ghost"
      :class="navClass"
      data-tip="浏览全部会话和项目"
      @click="desk.patch({ catalog: 'library' })"
      ><Library aria-hidden="true" />资料库</Button
    >
    <Button
      variant="ghost"
      :class="navClass"
      data-tip="探索可用的创作任务"
      @click="desk.patch({ catalog: 'explore' })"
      ><Compass aria-hidden="true" />探索</Button
    >
    <Dialog
      :open="s.catalog !== null"
      @update:open="
        (open) => {
          if (!open) close()
        }
      "
    >
      <DialogContent :class="dialogClass" :show-close-button="false">
        <motion.div
          :initial="entrance(s.reduced)"
          :animate="{ opacity: 1, y: 0 }"
          :transition="{ duration: s.reduced ? 0 : 0.16 }"
          class="p-4"
        >
          <div class="mb-1 flex items-center justify-between">
            <DialogTitle>{{ s.catalog === 'library' ? '资料库' : '探索' }}</DialogTitle>
            <Button variant="ghost" aria-label="关闭" :class="iconClass" data-tip="关闭" @click="close"
              ><X aria-hidden="true"
            /></Button>
          </div>
          <DialogDescription class="mb-4 text-sm text-muted-foreground">{{
            s.catalog === 'library'
              ? '查看当前页面中的会话和项目。'
              : '选择任务生成可编辑的草稿，确认后再发送。'
          }}</DialogDescription>
          <Tabs v-if="s.catalog === 'library'" default-value="threads">
            <TabsList class="pointer-coarse:min-h-12"
              ><TabsTrigger value="threads" class="pointer-coarse:min-h-11">全部会话</TabsTrigger
              ><TabsTrigger value="projects" class="pointer-coarse:min-h-11">项目</TabsTrigger></TabsList
            >
            <TabsContent value="threads"
              ><Button
                v-for="item in s.threads"
                :key="item.id"
                variant="ghost"
                :class="railItem"
                :data-tip="'打开会话：' + item.title"
                @click="desk.open(item)"
                ><MessagesSquare aria-hidden="true" /><span class="truncate">{{
                  item.title
                }}</span></Button
              ></TabsContent
            >
            <TabsContent value="projects"
              ><Button
                v-for="name in projects"
                :key="name"
                variant="ghost"
                :class="railItem"
                :data-tip="'打开项目：' + name"
                @click="desk.open(null, name)"
                ><FolderClosed aria-hidden="true" />{{ name }}</Button
              ></TabsContent
            >
          </Tabs>
          <template v-else
            ><Button
              v-for="([label, draft], i) in drafts"
              :key="label"
              variant="ghost"
              :class="railItem + ' text-left whitespace-normal'"
              :aria-label="'起草' + label"
              :data-tip="'将' + label + '任务填入输入区'"
              @click="desk.createDraft(draft)"
              ><component :is="icons[i]" aria-hidden="true" /><span class="grid flex-1 gap-1"
                ><b class="font-medium">起草{{ label }}</b
                ><small class="text-muted-foreground">{{ draft }}</small></span
              ><ArrowUpRight aria-hidden="true" /></Button
          ></template>
        </motion.div>
      </DialogContent>
    </Dialog>
  </div>
</template>
