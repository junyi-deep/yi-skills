<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { motion, useReducedMotion } from 'motion-v'
import { ensureTips } from '../../../kit/tooltip.js'
import { CardTitle } from '@/components/ui/card'
const reduce = useReducedMotion()
onMounted(ensureTips)
</script>
<template>
  <motion.section
    class="min-w-0 text-card-foreground"
    data-component="tree-select"
    :initial="reduce ? false : { opacity: 0, y: 3 }"
    :animate="{ opacity: 1, y: 0 }"
    :transition="{ duration: 0.16 }"
  >
    <CardTitle><h2>树形选择</h2></CardTitle>
    <details open>
      <summary>工作空间</summary>
      <details open>
        <summary>工程组</summary>
        <label>
          <input name="project" type="radio" checked />
          前端
        </label>
        <label>
          <input name="project" type="radio" />
          后端
        </label>
      </details>
      <label>
        <input name="project" type="radio" />
        设计组
      </label>
    </details>
  </motion.section>
</template>
