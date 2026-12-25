'use client'
import { useEffect, useState } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { ensureTips } from '../../../kit/tooltip.js'
import { CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select'
const pages = ['第 1 页', '第 2 页', '第 3 页']
export default function PaginationPattern() {
  const reduce = useReducedMotion()
  useEffect(ensureTips, [])

  const [index, setIndex] = useState(0)
  function choosePage(page: string) {
    setIndex(pages.indexOf(page))
  }
  return (
    <motion.section
      className="min-w-0 text-card-foreground"
      data-component="pagination"
      initial={reduce ? false : { opacity: 0, y: 3 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.16 }}
    >
      <CardTitle>
        <h2>分页</h2>
      </CardTitle>
      <nav aria-label="结果页码" className="row">
        <Button variant="outline" disabled={index === 0} onClick={() => setIndex(index - 1)}>
          上一页
        </Button>
        <Select
          value={pages[index]}
          onValueChange={(value) => {
            if (value) choosePage(value)
          }}
        >
          <SelectTrigger aria-label="当前页" data-tip="选择当前页" className="min-w-24 justify-between">
            <SelectValue placeholder="选择当前页" />
          </SelectTrigger>
          <SelectContent>
            {pages.map((choice) => (
              <SelectItem key={choice} value={choice}>
                {choice}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Button
          variant="outline"
          disabled={index === pages.length - 1}
          onClick={() => setIndex(index + 1)}
        >
          下一页
        </Button>
      </nav>
      <output>
        显示第 {index * 10 + 1}–{(index + 1) * 10} 条记录
      </output>
    </motion.section>
  )
}
