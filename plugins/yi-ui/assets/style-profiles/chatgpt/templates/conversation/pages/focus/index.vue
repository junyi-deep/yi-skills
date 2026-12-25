<script setup lang="ts">
import { ref, computed, shallowRef, onMounted, onBeforeUnmount } from 'vue'
import { motion } from 'motion-v'
import { ArrowLeft, Info } from '@lucide/vue'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Badge } from '@/components/ui/badge'
import Composer from '../../components/composer/index.vue'
import IconTooltip from '../../components/icon-tooltip/index.vue'
import { createWorkspace } from '../../workspace'
import { appearance, observeAppearance, curve, iconButton } from '../../appearance'
const actions = createWorkspace(true),
  state = shallowRef(actions.snapshot())
const reduce = ref(appearance().reduce)
const response = computed(() => state.value.session?.messages.at(-1))
let dispose: () => void
onMounted(() => {
  actions.subscribe(() => {
    state.value = actions.snapshot()
  })
  dispose = observeAppearance((p) => {
    reduce.value = p.reduce
  })
})
onBeforeUnmount(() => {
  dispose?.()
  actions.dispose()
})
</script>
<template>
  <main class="yi-conversation flex min-h-dvh flex-col gap-3 bg-background p-3">
    <IconTooltip />
    <header class="flex items-center justify-between">
      <a href="../workspace/" aria-label="返回工作台" data-tip="返回工作台" :class="iconButton"
        ><ArrowLeft class="size-4" aria-hidden="true"
      /></a>
      <Badge variant="secondary" class="rounded-full font-normal text-muted-foreground">临时对话</Badge>
      <Popover
        ><PopoverTrigger :class="iconButton" aria-label="附件说明" data-tip="附件说明"
          ><Info aria-hidden="true" class="size-4"
        /></PopoverTrigger>
        <PopoverContent
          align="end"
          id="attachment-help"
          class="max-w-[calc(100vw-28px)] rounded-2xl p-4 text-[13px]"
          ><motion.p
            :initial="reduce ? false : { opacity: 0, y: -3 }"
            :animate="{ opacity: 1, y: 0 }"
            :transition="curve(reduce)"
            >附件仅记录名称，示例回复留在当前页，关闭后不保留历史。</motion.p
          ></PopoverContent
        ></Popover
      >
    </header>
    <motion.div
      class="mx-auto my-auto w-full max-w-[620px] pb-[10vh]"
      :initial="reduce ? false : { opacity: 0, y: 8 }"
      :animate="{ opacity: 1, y: 0 }"
      :transition="curve(reduce, 0.24)"
    >
      <h1 class="mb-6 text-center text-[25px] font-medium tracking-tight">专注输入</h1>
      <Composer :state="state" :actions="actions" :reduce="reduce" />
      <motion.p
        v-if="response?.role === 'assistant'"
        aria-label="示例回复"
        class="mt-6 px-4 text-[15px] leading-7 whitespace-pre-wrap"
        :initial="reduce ? false : { opacity: 0, y: 4 }"
        :animate="{ opacity: 1, y: 0 }"
        :transition="curve(reduce)"
        >{{ response.text }}</motion.p
      >
    </motion.div>
  </main>
</template>
