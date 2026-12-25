<script setup lang="ts">
import { onMounted, ref, useId } from 'vue'
import { motion, useReducedMotion } from 'motion-v'
import { ensureTips } from '../../../kit/tooltip.js'
import { CardTitle } from '@/components/ui/card'
import { Slider } from '@/components/ui/slider'

const reduce = useReducedMotion()
onMounted(ensureTips)
const values = ref([0.7])
const field = ref<HTMLDivElement>()
const labelId = useId()
onMounted(() => {
  // shadcn 将外层属性传给滑块组，键盘实际聚焦在 Reka UI 的滑块上。
  field.value?.querySelector('[data-slot=slider-thumb]')?.setAttribute('aria-labelledby', labelId)
})
</script>
<template>
  <motion.section
    class="min-w-0 text-card-foreground"
    data-component="range"
    :initial="reduce ? false : { opacity: 0, y: 3 }"
    :animate="{ opacity: 1, y: 0 }"
    :transition="{ duration: 0.16 }"
  >
    <CardTitle><h2>连续参数</h2></CardTitle>
    <div ref="field" class="grid gap-3">
      <span :id="labelId">采样温度</span>
      <Slider :aria-labelledby="labelId" :min="0" :max="2" :step="0.1" v-model="values" />
    </div>
    <output>{{ values[0].toFixed(1) }}</output>
  </motion.section>
</template>
