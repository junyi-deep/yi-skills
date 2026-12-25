<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { motion, useReducedMotion } from 'motion-v'
import { ensureTips } from '../../../kit/tooltip.js'
import { CardTitle } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { Checkbox } from '@/components/ui/checkbox'

const reduce = useReducedMotion()
onMounted(ensureTips)
const only = ref(false)
</script>
<template>
  <motion.section
    class="min-w-0 text-card-foreground"
    data-component="terminal"
    :initial="reduce ? false : { opacity: 0, y: 3 }"
    :animate="{ opacity: 1, y: 0 }"
    :transition="{ duration: 0.16 }"
  >
    <CardTitle><h2>终端日志</h2></CardTitle>
    <Label class="inline-flex min-h-8 cursor-pointer items-center gap-2">
      <Checkbox aria-label="只看错误" data-tip="切换只看错误" v-model="only" />
      只看错误
    </Label>
    <pre><span v-if="!only">09:31　开始构建<br/>09:32　已验证文件<br/></span><span class="text-destructive">09:33　错误 · 缺少入口文件</span></pre>
  </motion.section>
</template>
