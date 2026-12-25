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
    data-component="comparison"
    :initial="reduce ? false : { opacity: 0, y: 3 }"
    :animate="{ opacity: 1, y: 0 }"
    :transition="{ duration: 0.16 }"
  >
    <CardTitle><h2>指标对比</h2></CardTitle>
    <div class="stack">
      <label>
        优化前　8 分钟
        <meter max="8" value="8">8</meter>
      </label>
      <label>
        优化后　3 分钟
        <meter max="8" value="3">3</meter>
      </label>
      <small>每次节省 5 分钟 · 示例数据</small>
    </div>
  </motion.section>
</template>
