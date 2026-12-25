<script setup lang="ts">
import { ref, computed } from 'vue'
import { motion } from 'motion-v'
import { ChevronDown, CornerDownLeft } from '@lucide/vue'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import { Collapsible, CollapsibleTrigger, CollapsibleContent } from '@/components/ui/collapsible'
import { curve, focusInput } from '../../appearance'
import { checklist, snippet, reviews, type Workspace, type Conversation } from '../../workspace'
import ChoiceMenu from '../choice-menu/index.vue'
const props = defineProps<{ state: Workspace; actions: Conversation; reduce: boolean }>()
const open = ref(false)
const count = computed(() => props.state.plan.filter(Boolean).length)
function insert() {
  props.actions.edit({ ...props.state.draft, text: snippet })
  focusInput()
}
</script>
<template>
  <motion.aside
    v-if="state.mode !== 'chat'"
    aria-label="任务上下文"
    :initial="reduce ? false : { opacity: 0, y: 6 }"
    :animate="{ opacity: 1, y: 0 }"
    :transition="curve(reduce)"
    class="mb-3 w-full min-w-0 rounded-2xl border border-border bg-muted/60 p-3 text-[13px]"
  >
    <template v-if="state.mode === 'work'">
      <div class="flex items-center justify-between">
        <h2 class="font-medium">任务清单</h2>
        <span class="text-xs tabular-nums text-muted-foreground" id="plan-count">{{ count }}/3</span
        ><span id="plan-progress" class="sr-only">已完成 {{ count }} / 3 项</span>
      </div>
      <div class="my-2 h-1 overflow-hidden rounded-full bg-accent">
        <motion.div
          class="h-full origin-left rounded-full bg-primary"
          :initial="false"
          :animate="{ scaleX: count / 3 }"
          :transition="curve(reduce, 0.25)"
        />
      </div>
      <div class="flex flex-wrap gap-x-5 gap-y-1">
        <Label
          v-for="(name, i) in checklist"
          :key="name"
          class="min-h-7 cursor-pointer gap-2 text-[13px] font-normal"
          ><Checkbox
            :aria-label="name"
            :data-tip="state.plan[i] ? '取消完成' : '标为完成'"
            :model-value="state.plan[i]"
            @update:model-value="actions.check(i, $event === true)"
          /><span :class="state.plan[i] ? 'text-muted-foreground line-through' : ''">{{
            name
          }}</span></Label
        >
      </div>
    </template>
    <div v-else id="snippet">
      <div class="flex flex-wrap items-center justify-between gap-1">
        <h2 class="font-medium">代码片段</h2>
        <ChoiceMenu
          name="代码回复方式"
          id="review"
          :reduce="reduce"
          :value="state.review"
          @change="actions.review"
          :items="reviews"
        />
      </div>
      <Collapsible v-model:open="open">
        <div class="flex flex-wrap items-center justify-between gap-1">
          <CollapsibleTrigger
            :data-tip="(open ? '收起' : '展开') + '空列表示例'"
            class="inline-flex cursor-pointer items-center gap-1 rounded-lg py-1.5 hover:underline"
            ><motion.span :animate="{ rotate: open ? 180 : 0 }" :transition="curve(reduce)"
              ><ChevronDown class="size-3.5" aria-hidden="true" /></motion.span
            >查看空列表示例</CollapsibleTrigger
          >
          <Button
            variant="outline"
            size="sm"
            class="rounded-full"
            data-tip="将示例代码加入输入框"
            @click="insert"
            ><CornerDownLeft aria-hidden="true" />加入输入框</Button
          >
        </div>
        <CollapsibleContent
          ><motion.pre
            :initial="reduce ? false : { opacity: 0, y: -4 }"
            :animate="{ opacity: 1, y: 0 }"
            :transition="curve(reduce)"
            class="mt-2 overflow-x-auto rounded-xl bg-card p-3 text-xs"
            ><code>{{ snippet }}</code></motion.pre
          ></CollapsibleContent
        >
      </Collapsible>
    </div></motion.aside
  >
</template>
