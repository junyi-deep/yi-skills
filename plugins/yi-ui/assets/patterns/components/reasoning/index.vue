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
    data-component="reasoning"
    :initial="reduce ? false : { opacity: 0, y: 3 }"
    :animate="{ opacity: 1, y: 0 }"
    :transition="{ duration: 0.16 }"
  >
    <CardTitle><h2>推理摘要</h2></CardTitle>
    <details>
      <summary>已核对 3 份材料</summary>
      <ol>
        <li>读取项目要求</li>
        <li>核对版本差异</li>
        <li>生成变更摘要</li>
      </ol>
    </details>
  </motion.section>
</template>
