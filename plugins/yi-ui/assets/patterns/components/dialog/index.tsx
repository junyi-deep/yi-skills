'use client'
import { useEffect } from 'react'
import { motion, useReducedMotion } from 'motion/react'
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

export default function DialogPattern() {
  const reduce = useReducedMotion()
  useEffect(ensureTips, [])

  return (
    <motion.section
      className="min-w-0 text-card-foreground"
      data-component="dialog"
      initial={reduce ? false : { opacity: 0, y: 3 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.16 }}
    >
      <CardTitle>
        <h2>模态对话框</h2>
      </CardTitle>
      <Dialog>
        <DialogTrigger render={<Button variant="outline" />}>查看范围</DialogTrigger>
        <DialogContent showCloseButton={false}>
          <DialogHeader>
            <DialogTitle>审查范围</DialogTitle>
            <DialogDescription>本次只核对当前页面的可见控件。</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose render={<Button />}>关闭</DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </motion.section>
  )
}
