'use client'
import { useEffect } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { ensureTips } from '../../../kit/tooltip.js'
import { CardTitle } from '@/components/ui/card'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'

export default function TabsPattern() {
  const reduce = useReducedMotion()
  useEffect(ensureTips, [])

  return (
    <motion.section
      className="min-w-0 text-card-foreground"
      data-component="tabs"
      initial={reduce ? false : { opacity: 0, y: 3 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.16 }}
    >
      <CardTitle>
        <h2>标签页</h2>
      </CardTitle>
      <Tabs defaultValue="overview">
        <TabsList activateOnFocus aria-label="工作区">
          <TabsTrigger value="overview">概览</TabsTrigger>
          <TabsTrigger value="record">历史</TabsTrigger>
        </TabsList>
        <TabsContent value="overview">当前有两份报告待核对。</TabsContent>
        <TabsContent value="record">昨天已导出三份报告。</TabsContent>
      </Tabs>
    </motion.section>
  )
}
