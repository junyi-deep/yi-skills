<script setup lang="ts">
import { onMounted } from 'vue'
import { motion, useReducedMotion } from 'motion-v'
import { ensureTips } from '../../../kit/tooltip.js'
import { CardTitle } from '@/components/ui/card'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Label } from '@/components/ui/label'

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
    <RadioGroup default-value="自动" class="segment" aria-label="回复方式">
      <Label class="segment-option">
        <RadioGroupItem value="自动" aria-label="自动" data-tip="切换到自动" />
        自动
      </Label>
      <Label class="segment-option">
        <RadioGroupItem value="快速" aria-label="快速" data-tip="切换到快速" />
        快速
      </Label>
      <Label class="segment-option">
        <RadioGroupItem value="深入" aria-label="深入" data-tip="切换到深入" />
        深入
      </Label>
    </RadioGroup>
  </motion.section>
</template>
