<script setup lang="ts">
import { onMounted, ref, computed, onBeforeUnmount } from 'vue'
import { motion, useReducedMotion } from 'motion-v'
import { ensureTips } from '../../../kit/tooltip.js'
import { CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Checkbox } from '@/components/ui/checkbox'

const statuses = {
  idle: { icon: '#yi-icon-sliders', tip: '保存当前参数', info: '' },
  busy: { icon: '#yi-icon-loading', tip: '正在保存，请稍候', info: '正在保存…' },
  error: { icon: '#yi-icon-warning', tip: '保存失败，点击重试', info: '保存失败，请关闭模拟失败后重试' },
  success: { icon: '#yi-icon-check', tip: '已保存，可再次保存当前参数', info: '已保存偏好' },
}
const reduce = useReducedMotion()
onMounted(ensureTips)

const fail = ref(false)
const phase = ref<keyof typeof statuses>('idle')
const status = computed(() => statuses[phase.value])
const busy = computed(() => phase.value === 'busy')
let timer: number | undefined
function save() {
  if (busy.value) return
  const failNow = fail.value
  phase.value = 'busy'
  timer = window.setTimeout(() => {
    phase.value = failNow ? 'error' : 'success'
  }, 850)
}
onBeforeUnmount(() => clearTimeout(timer))
</script>
<template>
  <motion.section
    class="min-w-0 text-card-foreground"
    data-component="async-action"
    :initial="reduce ? false : { opacity: 0, y: 3 }"
    :animate="{ opacity: 1, y: 0 }"
    :transition="{ duration: 0.16 }"
  >
    <CardTitle><h2>异步操作</h2></CardTitle>
    <div class="row">
      <Button
        type="button"
        class="primary"
        :data-tip="status.tip"
        @click="save"
        :aria-busy="busy"
        :aria-disabled="busy"
      >
        <motion.svg
          class="icon"
          aria-hidden="true"
          :animate="{ rotate: busy && !reduce ? 360 : 0 }"
          :transition="{
            duration: busy && !reduce ? 0.75 : 0,
            repeat: busy && !reduce ? Infinity : 0,
            ease: 'linear',
          }"
        >
          <use :href="status.icon" />
        </motion.svg>
        保存偏好
      </Button>
      <Label class="inline-flex min-h-8 cursor-pointer items-center gap-2">
        <Checkbox aria-label="模拟失败" data-tip="切换模拟失败" v-model="fail" />
        模拟失败
      </Label>
    </div>
    <output>{{ status.info }}</output>
  </motion.section>
</template>
