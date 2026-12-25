'use client'
import { useEffect, useState } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { ensureTips } from '../../../kit/tooltip.js'
import { CardTitle } from '@/components/ui/card'
import { Popover, PopoverTrigger, PopoverContent } from '@/components/ui/popover'
import { Button } from '@/components/ui/button'
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select'

const names = ['开始', '结束']
const week = [...'一二三四五六日']
const pad = (n: number) => String(n).padStart(2, '0')
function today() {
  const now = new Date()
  return [now.getFullYear(), pad(now.getMonth() + 1), pad(now.getDate())].join('-')
}
const years = Array.from({ length: 201 }, (_, i) => String(new Date().getFullYear() + i - 100))
const months = Array.from({ length: 12 }, (_, i) => pad(i + 1))
function days(year: string, month: string) {
  const offset = (new Date(+year, +month - 1, 1).getDay() + 6) % 7
  return Array.from({ length: offset + new Date(+year, +month, 0).getDate() }, (_, i) => {
    const day = i - offset + 1
    return { day, value: day > 0 ? [year, month, pad(day)].join('-') : '' }
  })
}
function invalid([from, to]: string[]) {
  return Boolean(from && to && to < from)
}
function describe(dates: string[]) {
  if (!dates.every(Boolean)) return '请选择起止日期'
  return invalid(dates) ? '结束日期应晚于或等于开始日期' : dates.join(' 至 ')
}

export default function DateRangePattern() {
  const reduce = useReducedMotion()
  useEffect(ensureTips, [])

  const [dates, setDates] = useState(['', ''])
  const [index, setIndex] = useState(-1)
  const [year, setYear] = useState(years[100])
  const [month, setMonth] = useState(months[0])
  function choose(i: number, open: boolean) {
    if (!open) {
      setIndex((active) => (active === i ? -1 : active))
      return
    }
    const [y, m] = (dates[i] || dates[0] || today()).split('-')
    setYear(y)
    setMonth(m)
    setIndex(i)
  }
  function commit(i: number, value: string) {
    setDates(dates.map((d, n) => (i === n ? value : d)))
    setIndex(-1)
  }

  return (
    <motion.section
      className="min-w-0 text-card-foreground"
      data-component="date-range"
      initial={reduce ? false : { opacity: 0, y: 3 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.16 }}
    >
      <CardTitle>
        <h2>日期区间</h2>
      </CardTitle>

      <div className="flex flex-wrap gap-3">
        {names.map((name, i) => (
          <Popover key={name} open={index === i} onOpenChange={(next) => choose(i, next)}>
            <PopoverTrigger render={<Button variant="outline" data-tip={'选择' + name + '日期'} />}>
              {name} · {dates[i] || '选择日期'}
            </PopoverTrigger>
            <PopoverContent
              align="start"
              aria-label={'选择' + name + '日期'}
              className="max-w-[calc(100vw-1rem)]"
            >
              <div className="flex justify-between gap-2">
                <Select value={year} onValueChange={(value) => value && setYear(value)}>
                  <SelectTrigger aria-label="年份" data-tip="选择年份">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {years.map((y) => (
                      <SelectItem key={y} value={y}>
                        {y}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Select value={month} onValueChange={(value) => value && setMonth(value)}>
                  <SelectTrigger aria-label="月份" data-tip="选择月份">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {months.map((m) => (
                      <SelectItem key={m} value={m}>
                        {m}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-7 gap-0.5 text-center">
                {week.map((day) => (
                  <small key={day}>{day}</small>
                ))}
                {days(year, month).map(({ day, value }, pos) =>
                  value ? (
                    <Button
                      key={value}
                      variant={dates[i] === value ? 'default' : 'ghost'}
                      aria-label={value}
                      aria-pressed={dates[i] === value}
                      className="size-auto min-h-8 p-0"
                      onClick={() => commit(i, value)}
                    >
                      {day}
                    </Button>
                  ) : (
                    <span key={pos} />
                  ),
                )}
              </div>
              <div className="flex justify-end gap-1">
                <Button variant="ghost" onClick={() => commit(i, '')}>
                  清空
                </Button>
                <Button variant="outline" onClick={() => commit(i, today())}>
                  今天
                </Button>
              </div>
            </PopoverContent>
          </Popover>
        ))}
      </div>
      <output aria-live="polite" className={invalid(dates) ? 'text-destructive' : ''}>
        {describe(dates)}
      </output>
    </motion.section>
  )
}
