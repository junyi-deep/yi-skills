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
    data-component="json-tree"
    :initial="reduce ? false : { opacity: 0, y: 3 }"
    :animate="{ opacity: 1, y: 0 }"
    :transition="{ duration: 0.16 }"
  >
    <CardTitle><h2>JSON 查看器</h2></CardTitle>
    <details open>
      <summary>任务对象</summary>
      <pre>"state": "ready"</pre>
      <details>
        <summary>steps [2]</summary>
        <pre>["读取", "核对"]</pre>
      </details>
    </details>
  </motion.section>
</template>
