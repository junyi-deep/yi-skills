'use client'
import { useEffect } from 'react'
import { motion, useReducedMotion } from 'motion/react'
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

export default function DrawerPattern() {
  const reduce = useReducedMotion()
  useEffect(ensureTips, [])

  return (
    <motion.section
      className="min-w-0 text-card-foreground"
      data-component="drawer"
      initial={reduce ? false : { opacity: 0, y: 3 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.16 }}
    >
      <CardTitle>
        <h2>详情抽屉</h2>
      </CardTitle>
      <Sheet>
        <SheetTrigger render={<Button variant="outline" />}>查看范围</SheetTrigger>
        <SheetContent showCloseButton={false}>
          <SheetHeader>
            <SheetTitle>审查范围</SheetTitle>
            <SheetDescription>本次只核对当前页面的可见控件。</SheetDescription>
          </SheetHeader>
          <SheetFooter>
            <SheetClose render={<Button />}>关闭</SheetClose>
          </SheetFooter>
        </SheetContent>
      </Sheet>
    </motion.section>
  )
}
