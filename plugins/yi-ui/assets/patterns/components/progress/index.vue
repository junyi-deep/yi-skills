<script setup lang="ts">
import { onMounted, ref, watch } from 'vue'
import { motion, useReducedMotion } from 'motion-v'
import { ensureTips } from '../../../kit/tooltip.js'
import { CardTitle } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { Button } from '@/components/ui/button'

const reduce = useReducedMotion()
onMounted(ensureTips)

const count = ref(0)
const running = ref(false)
function toggle() {
  if (count.value === 8) count.value = 0
  running.value = !running.value
}
watch([running, count], ([active], _, cleanup) => {
  if (!active) return
  const timer = window.setTimeout(() => {
    if (++count.value === 8) running.value = false
  }, 500)
  cleanup(() => clearTimeout(timer))
})
</script>
<template>
  <motion.section
    class="min-w-0 text-card-foreground"
    data-component="progress"
    :initial="reduce ? false : { opacity: 0, y: 3 }"
    :animate="{ opacity: 1, y: 0 }"
    :transition="{ duration: 0.16 }"
  >
    <CardTitle><h2>任务进度</h2></CardTitle>
    <Progress :model-value="(count / 8) * 100" aria-label="处理进度" />
    <div class="row">
      <output>已完成 {{ count }}/8</output>
      <Button variant="outline" @click="toggle">
        {{ running ? '暂停' : count === 8 ? '重新开始' : count ? '继续' : '开始' }}
      </Button>
    </div>
  </motion.section>
</template>
