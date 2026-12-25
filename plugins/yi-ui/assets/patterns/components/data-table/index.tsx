'use client'
import { useEffect, useState } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { ensureTips } from '../../../kit/tooltip.js'
import { CardTitle } from '@/components/ui/card'
import { Table, TableHeader, TableRow, TableHead, TableBody, TableCell } from '@/components/ui/table'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Checkbox } from '@/components/ui/checkbox'

const tasks = [
  { label: '读取文件', time: 18 },
  { label: '生成索引', time: 41 },
  { label: '整理目录', time: 31 },
  { label: '执行检查', time: 65 },
  { label: '导出报告', time: 9 },
]
function ordering(order: number) {
  return {
    title: order === 0 ? '耗时' : order === 1 ? '耗时升序' : '耗时降序',
    direction: order === 0 ? 'none' : order === 1 ? 'ascending' : 'descending',
  } as const
}
function slice(page: number, order: number) {
  return [...tasks].sort((a, b) => order * (a.time - b.time)).slice(page * 3, page * 3 + 3)
}
function toggle(list: string[], label: string, checked: boolean) {
  return checked ? [...list, label] : list.filter((x) => x !== label)
}

export default function DataTablePattern() {
  const reduce = useReducedMotion()
  useEffect(ensureTips, [])

  const [order, setOrder] = useState(0)
  const [page, setPage] = useState(0)
  const [selected, setSelected] = useState<string[]>([])
  const sort = ordering(order)
  const rows = slice(page, order)

  return (
    <motion.section
      className="min-w-0 text-card-foreground"
      data-component="data-table"
      initial={reduce ? false : { opacity: 0, y: 3 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.16 }}
    >
      <CardTitle>
        <h2>任务数据表</h2>
      </CardTitle>
      <div
        onKeyDown={(e) => {
          if (e.key === 'Escape') setSelected([])
        }}
      >
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>任务</TableHead>
              <TableHead aria-sort={sort.direction}>
                <Button
                  variant="ghost"
                  onClick={() => {
                    setPage(0)
                    setOrder(order === 1 ? -1 : 1)
                  }}
                >
                  {sort.title}
                </Button>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map(({ label, time }) => (
              <TableRow key={label}>
                <TableCell>
                  <Label className="flex cursor-pointer items-center gap-2">
                    <Checkbox
                      checked={selected.includes(label)}
                      onCheckedChange={(checked) => setSelected(toggle(selected, label, checked))}
                      aria-label={label}
                      data-tip={'切换选择 ' + label}
                    />
                    {label}
                  </Label>
                </TableCell>
                <TableCell>{time} 秒</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        <div className="row">
          <Button variant="outline" disabled={!page} onClick={() => setPage(page - 1)}>
            上一页
          </Button>
          <output>
            第 {page + 1} 页 · 已选 {selected.length}
          </output>
          <Button
            variant="outline"
            disabled={(page + 1) * 3 >= tasks.length}
            onClick={() => setPage(page + 1)}
          >
            下一页
          </Button>
        </div>
      </div>
    </motion.section>
  )
}
