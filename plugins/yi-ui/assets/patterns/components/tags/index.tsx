'use client'
import { useEffect, useState, useRef } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { ensureTips } from '../../../kit/tooltip.js'
import { CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'

export default function TagsPattern() {
  const reduce = useReducedMotion()
  useEffect(ensureTips, [])

  const input = useRef<HTMLInputElement>(null)
  const [value, setValue] = useState('')
  const [tags, setTags] = useState<string[]>([])
  const [error, setError] = useState('')
  function add() {
    const clean = value.trim()
    if (!clean) return
    if (tags.includes(clean)) return setError('标签已存在')
    setTags([...tags, clean])
    setValue('')
    setError('')
  }
  function remove(tag: string) {
    setTags(tags.filter((item) => item !== tag))
    setError('')
    input.current?.focus()
  }
  return (
    <motion.section
      className="min-w-0 text-card-foreground"
      data-component="tags"
      initial={reduce ? false : { opacity: 0, y: 3 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.16 }}
    >
      <CardTitle>
        <h2>标签输入</h2>
      </CardTitle>
      <div className="stack">
        <Input
          ref={input}
          aria-label="添加标签"
          placeholder="输入后按回车"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.nativeEvent.isComposing) {
              e.preventDefault()
              add()
            }
          }}
        />
        <div className="flex flex-wrap gap-1.5">
          {tags.map((tag) => (
            <Button
              key={tag}
              variant="secondary"
              size="sm"
              data-tip={'移除标签 ' + tag}
              aria-label={'移除标签 ' + tag}
              onClick={() => remove(tag)}
            >
              {tag}
              <span aria-hidden="true">×</span>
            </Button>
          ))}
        </div>
        <output>{error}</output>
      </div>
    </motion.section>
  )
}
