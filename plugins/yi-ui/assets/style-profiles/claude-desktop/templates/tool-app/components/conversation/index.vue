<script setup lang="ts">
import { ref, watch } from 'vue'
import { motion } from 'motion-v'
import { BookOpenText, CheckCheck, ListTree } from '@lucide/vue'
import { Button } from '@/components/ui/button'
import {
  prompts,
  promptLabels,
  rays,
  serif,
  instant,
  spring,
  entrance,
  focusLater,
  type View,
} from '../../desk'
import Composer from '../composer/index.vue'
const icons = [CheckCheck, BookOpenText, ListTree]
const props = defineProps<View>()
const body = ref<HTMLDivElement>()
watch(
  () => props.s.active,
  () => {
    if (body.value) body.value.scrollTop = body.value.scrollHeight
  },
  { flush: 'post' },
)
</script>
<template>
  <section :class="['flex min-h-0 flex-1 flex-col px-3 sm:px-6', !s.active ? 'overflow-y-auto' : '']">
    <div
      v-if="s.active"
      :key="s.active.title"
      ref="body"
      class="min-h-0 flex-1 overflow-y-auto"
      aria-live="polite"
      aria-label="会话消息"
    >
      <div class="mx-auto max-w-[684px] space-y-7 py-7">
        <motion.article
          v-for="({ role, text }, i) in s.active.messages"
          :key="i"
          :initial="entrance(s.reduced)"
          :animate="{ opacity: 1, y: 0 }"
          :transition="s.reduced ? instant : { duration: 0.16 }"
          :class="[
            'message whitespace-pre-wrap [overflow-wrap:anywhere]',
            role === 'user'
              ? 'ml-auto w-fit max-w-[82%] rounded-[18px] bg-[var(--yi-accent-soft)] px-4 py-2.5 text-[15px]'
              : serif + ' text-[17px] leading-[1.8]',
          ]"
          >{{ text }}</motion.article
        >
        <div v-if="s.pending" class="flex gap-1" aria-hidden="true">
          <motion.span
            v-for="n in [0, 1, 2]"
            :key="n"
            class="size-1.5 rounded-full bg-primary"
            :animate="{ y: s.reduced ? 0 : [0, -4, 0] }"
            :transition="{ repeat: s.reduced ? 0 : Infinity, delay: n * 0.11, duration: 0.62 }"
          />
        </div>
      </div>
    </div>
    <div
      :class="[
        'mx-auto w-full max-w-[684px]',
        s.active ? 'py-4' : 'my-auto py-10 min-[721px]:pb-[15dvh]',
      ]"
    >
      <motion.h1
        v-if="!s.active"
        :key="s.project"
        :initial="entrance(s.reduced)"
        :animate="{ opacity: 1, y: 0 }"
        :transition="s.reduced ? instant : spring"
        :class="
          serif +
          ' mb-7 flex items-center justify-center gap-3 text-center text-[clamp(1.65rem,3vw,2.5rem)] font-medium tracking-tight'
        "
      >
        <motion.svg
          aria-hidden="true"
          class="size-[1em] text-[var(--yi-emblem)]"
          viewBox="0 0 40 40"
          fill="currentColor"
          :initial="s.reduced ? false : { rotate: -14 }"
          :animate="{ rotate: 0 }"
          :transition="s.reduced ? instant : spring"
          ><path
            v-for="[angle, len] in rays"
            :key="angle"
            :d="'M18 21 L18 ' + (20 - len) + ' l3 -1 L22 21Z'"
            :transform="'rotate(' + angle + ' 20 20)'"
        /></motion.svg>
        {{ s.project === '编辑工作台' ? '今天想写点什么？' : s.project }}
      </motion.h1>
      <Composer :s="s" :desk="desk" />
      <div v-if="!s.active" class="mt-4 flex flex-wrap justify-center gap-2" aria-label="示例任务">
        <motion.div
          v-for="(task, i) in prompts"
          :key="task"
          :while-hover="s.reduced ? {} : { y: -1.5 }"
          :while-tap="s.reduced ? {} : { scale: 0.97 }"
          :transition="s.reduced ? instant : spring"
        >
          <Button
            variant="outline"
            class="h-8 gap-1.5 rounded-full border-border bg-transparent px-3 text-[13px] font-normal text-muted-foreground shadow-none pointer-coarse:h-11"
            :data-tip="task"
            :aria-label="task"
            @click="
              () => {
                desk.patch({ draft: task })
                focusLater('prompt')
              }
            "
            ><component :is="icons[i]" class="size-3.5" aria-hidden="true" />{{
              promptLabels[i]
            }}</Button
          ></motion.div
        >
      </div>
    </div>
  </section>
</template>
