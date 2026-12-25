<script setup lang="ts">
import { onMounted } from 'vue'
import { motion, useReducedMotion } from 'motion-v'
import { ensureTips } from '../../../kit/tooltip.js'
import { CardTitle } from '@/components/ui/card'
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogClose,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'

const reduce = useReducedMotion()
onMounted(ensureTips)
</script>
<template>
  <motion.section
    class="min-w-0 text-card-foreground"
    data-component="dialog"
    :initial="reduce ? false : { opacity: 0, y: 3 }"
    :animate="{ opacity: 1, y: 0 }"
    :transition="{ duration: 0.16 }"
  >
    <CardTitle><h2>模态对话框</h2></CardTitle>
    <Dialog>
      <DialogTrigger as-child><Button variant="outline">查看范围</Button></DialogTrigger>
      <DialogContent :show-close-button="false">
        <DialogHeader>
          <DialogTitle>审查范围</DialogTitle>
          <DialogDescription>本次只核对当前页面的可见控件。</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose as-child><Button>关闭</Button></DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </motion.section>
</template>
