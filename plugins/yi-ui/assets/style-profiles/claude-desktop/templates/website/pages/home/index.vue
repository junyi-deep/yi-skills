<script setup lang="ts">
import { onMounted, onBeforeUnmount, ref } from 'vue'
import { motion } from 'motion-v'
import { ArrowUpRight } from '@lucide/vue'
import { buttonVariants } from '@/components/ui/button'
import { desk, enter, title, watchAppearance } from '../../site'
import Disclosure from '../../components/disclosure/index.vue'
import SiteHeader from '../../components/site-header/index.vue'
import IconTooltip from '../../components/icon-tooltip/index.vue'
const action = buttonVariants({
  class:
    'mt-6 h-11 gap-2 rounded-xl bg-foreground px-5 text-[15px] text-background hover:bg-foreground/85',
})
const reduced = ref(true)
let stop: () => void
onMounted(() => {
  stop = watchAppearance((value) => (reduced.value = value))
})
onBeforeUnmount(() => stop())
</script>
<template>
  <motion.div
    :initial="enter(reduced)"
    :animate="{ opacity: 1, y: 0 }"
    :transition="{ duration: reduced ? 0 : 0.18 }"
    class="min-h-dvh bg-background pb-14 text-foreground antialiased"
    ><IconTooltip /><SiteHeader current="home" :reduced="reduced" />
    <main class="mx-auto max-w-[1160px] px-5 md:px-10">
      <section
        class="grid items-center gap-12 border-b border-border py-12 md:grid-cols-[1.15fr_1fr] md:py-24"
      >
        <div>
          <h1 :class="title">从评审笔记里<br />找出待办。</h1>
          <p class="mt-5 max-w-md text-[17px] leading-8 text-muted-foreground">
            选中一个项目，写下修改意见。拾页帮你把原稿、批注和交付日期放在一起。
          </p>
          <a :href="desk" :class="action" data-tip="进入本地演示工作区"
            >体验工作区<ArrowUpRight class="size-4" aria-hidden="true"
          /></a>
        </div>
        <motion.article
          :while-hover="reduced ? {} : { rotate: -1, y: -3 }"
          :transition="{ duration: reduced ? 0 : 0.2 }"
          class="rounded-2xl bg-muted p-7 sm:p-10"
        >
          <small class="font-mono tracking-wide text-muted-foreground">编辑手记　/　周四</small>
          <svg
            class="mx-auto my-4 h-36 w-44 fill-none stroke-primary"
            stroke-width="1.6"
            stroke-linecap="round"
            viewBox="0 0 120 100"
            aria-hidden="true"
          >
            <motion.path
              :initial="reduced ? false : { pathLength: 0 }"
              :animate="{ pathLength: 1 }"
              :transition="{ duration: reduced ? 0 : 0.7 }"
              d="M18 85Q35 67 62 39M37 64Q25 33 92 12Q88 60 37 64ZM42 59L44 42M51 50L71 46M16 89Q34 84 63 89T99 85"
            />
          </svg>
          <h2 class="font-[family-name:var(--yi-font-heading)] text-3xl">春季刊封面</h2>
          <p class="mt-4 text-muted-foreground"><del>再看看第二稿。</del></p>
          <p class="mt-2 leading-7">
            保留第二稿的留白。把副标题移到书脊旁，<ins class="text-primary underline-offset-4"
              >周五前寄出样张</ins
            >。
          </p>
        </motion.article>
      </section>
      <section class="mx-auto max-w-2xl pt-14">
        <h2 class="font-[family-name:var(--yi-font-heading)] text-3xl">常见问题</h2>
        <p class="my-5 text-muted-foreground">工作区使用本地演示数据，输入内容留在当前页面。</p>
        <Disclosure chapter="home" :reduced="reduced" />
        <a href="../guide/" :class="action" data-tip="阅读入门指南"
          >阅读入门指南<ArrowUpRight aria-hidden="true"
        /></a>
      </section></main
  ></motion.div>
</template>
