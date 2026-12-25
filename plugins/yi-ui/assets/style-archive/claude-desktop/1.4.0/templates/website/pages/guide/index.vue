<script setup lang="ts">
import { onMounted, onBeforeUnmount } from 'vue'
import { motion, useReducedMotion } from 'motion-v'
import SiteHeader from '../../components/site-header/index.vue'
import Disclosure from '../../components/disclosure/index.vue'
import { mount } from '../../components/site-header/controller.js'
import { ensureTips } from '../../components/icon-tooltip/controller.js'
const reduce = useReducedMotion()
let cleanup: void | (() => void)
onMounted(() => {
  ensureTips()
  cleanup = mount()
})
onBeforeUnmount(() => cleanup?.())
</script>
<template>
  <motion.div
    class="yi-page"
    :initial="reduce ? false : { opacity: 0.6 }"
    :animate="{ opacity: 1 }"
    :transition="{ duration: 0.15 }"
  >
    <SiteHeader current="guide" />
    <main>
      <article class="article">
        <h1>开始整理项目</h1>
        <p>先写下任务背景和期望结果。遇到具体问题时展开对应步骤。</p>
        <Disclosure name="guide-steps" label="选择项目和示例任务">
          <p>项目入口在左侧导航中。示例任务会先填入输入框，可以编辑后提交。</p>
        </Disclosure>
        <Disclosure name="guide-steps" label="搜索最近会话">
          <p>打开会话搜索，输入标题或消息关键字，再选择结果。也可使用 Ctrl 或 Cmd 加 K。</p>
        </Disclosure>
        <Disclosure name="guide-steps" label="选择回复方式">
          <p>发送前，在输入区切换均衡、简洁或深入。</p>
        </Disclosure>
      </article>
    </main>
    <footer>
      <span>拾页</span>
      <a href="../../../tool-app/pages/workspace/">进入工作区</a>
    </footer>
  </motion.div>
</template>
