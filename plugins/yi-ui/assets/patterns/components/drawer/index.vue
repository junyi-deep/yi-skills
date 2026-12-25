<script setup lang="ts">
import { onMounted } from 'vue'
import { motion, useReducedMotion } from 'motion-v'
import { ensureTips } from '../../../kit/tooltip.js'
import { CardTitle } from '@/components/ui/card'
import {
  Sheet,
  SheetTrigger,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetFooter,
  SheetClose,
} from '@/components/ui/sheet'
import { Button } from '@/components/ui/button'

const reduce = useReducedMotion()
onMounted(ensureTips)
</script>
<template>
  <motion.section
    class="min-w-0 text-card-foreground"
    data-component="drawer"
    :initial="reduce ? false : { opacity: 0, y: 3 }"
    :animate="{ opacity: 1, y: 0 }"
    :transition="{ duration: 0.16 }"
  >
    <CardTitle><h2>详情抽屉</h2></CardTitle>
    <Sheet>
      <SheetTrigger as-child><Button variant="outline">查看范围</Button></SheetTrigger>
      <SheetContent :show-close-button="false">
        <SheetHeader>
          <SheetTitle>审查范围</SheetTitle>
          <SheetDescription>本次只核对当前页面的可见控件。</SheetDescription>
        </SheetHeader>
        <SheetFooter>
          <SheetClose as-child><Button>关闭</Button></SheetClose>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  </motion.section>
</template>
