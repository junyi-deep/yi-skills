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
    data-component="segmented"
    :initial="reduce ? false : { opacity: 0, y: 3 }"
    :animate="{ opacity: 1, y: 0 }"
    :transition="{ duration: 0.16 }"
  >
    <CardTitle><h2>分段选择</h2></CardTitle>
    <div class="segment" role="radiogroup" aria-label="回复方式">
      <label>
        <input type="radio" name="mode" checked />
        自动
      </label>
      <label>
        <input type="radio" name="mode" />
        快速
      </label>
      <label>
        <input type="radio" name="mode" />
        深入
      </label>
    </div>
  </motion.section>
</template>
