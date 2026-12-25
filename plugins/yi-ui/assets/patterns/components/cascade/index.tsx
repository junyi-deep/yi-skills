'use client'
import { useEffect, useState } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { ensureTips } from '../../../kit/tooltip.js'
import { CardTitle } from '@/components/ui/card'
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select'

const categories: Record<string, string[]> = { 模型: ['通用', '推理'], 工具: ['搜索', '文件'] }
const groups = Object.keys(categories)
export default function CascadePattern() {
  const reduce = useReducedMotion()
  useEffect(ensureTips, [])

  const [group, setGroup] = useState(groups[0])
  const items = categories[group]
  const [item, changeItem] = useState(items[0])
  function changeGroup(next: string) {
    setGroup(next)
    changeItem(categories[next][0])
  }
  return (
    <motion.section
      className="min-w-0 text-card-foreground"
      data-component="cascade"
      initial={reduce ? false : { opacity: 0, y: 3 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.16 }}
    >
      <CardTitle>
        <h2>级联菜单</h2>
      </CardTitle>
      <div className="flex flex-wrap items-center gap-3">
        <div className="grid gap-1.5">
          <small>分组</small>
          <Select
            value={group}
            onValueChange={(value) => {
              if (value) changeGroup(value)
            }}
          >
            <SelectTrigger aria-label="分组" data-tip="选择分组" className="min-w-24 justify-between">
              <SelectValue placeholder="选择分组" />
            </SelectTrigger>
            <SelectContent>
              {groups.map((choice) => (
                <SelectItem key={choice} value={choice}>
                  {choice}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="grid gap-1.5">
          <small>项目</small>
          <Select
            value={item}
            onValueChange={(value) => {
              if (value) changeItem(value)
            }}
          >
            <SelectTrigger aria-label="项目" data-tip="选择项目" className="min-w-24 justify-between">
              <SelectValue placeholder="选择项目" />
            </SelectTrigger>
            <SelectContent>
              {items.map((choice) => (
                <SelectItem key={choice} value={choice}>
                  {choice}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
      <output>
        {group} / {item}
      </output>
    </motion.section>
  )
}
