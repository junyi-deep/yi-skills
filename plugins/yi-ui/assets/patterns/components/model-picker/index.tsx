'use client'
import { useEffect, useState, useRef, useId } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { ensureTips } from '../../../kit/tooltip.js'
import { CardTitle } from '@/components/ui/card'
import { Popover, PopoverTrigger, PopoverContent } from '@/components/ui/popover'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

const choices = ['通用 · 标准', '通用 · 快速', '推理 · 深度', '推理 · 代码', '本地 · 离线']
function filterModels(selected: string, query: string) {
  return [selected, ...choices.filter((name) => name !== selected)].filter((name) =>
    name.includes(query.trim()),
  )
}
export default function ModelPickerPattern() {
  const reduce = useReducedMotion()
  useEffect(ensureTips, [])

  const uid = useId()
  const input = useRef<HTMLInputElement>(null)
  const [selected, setSelected] = useState(choices[0])
  const [draft, setDraft] = useState(selected)
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)
  const [open, setOpen] = useState(false)
  const filtered = filterModels(selected, query)
  function show(value = '') {
    setQuery(value)
    setActive(0)
    setOpen(true)
  }
  function close() {
    setOpen(false)
    setDraft(selected)
  }
  function select(model: string) {
    input.current?.focus()
    setSelected(model)
    setDraft(model)
    setOpen(false)
  }
  useEffect(() => {
    if (open) document.getElementById(uid + '-' + active)?.scrollIntoView({ block: 'nearest' })
  }, [open, active, uid])

  return (
    <motion.section
      className="min-w-0 text-card-foreground"
      data-component="model-picker"
      initial={reduce ? false : { opacity: 0, y: 3 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.16 }}
    >
      <CardTitle>
        <h2>模型选择</h2>
      </CardTitle>

      <Popover open={open} onOpenChange={(next) => (next ? show() : close())}>
        <div className="model-input">
          <PopoverTrigger
            render={
              <Button variant="ghost" size="icon" aria-label="选择模型" data-tip="展开或收起可选模型" />
            }
            onClick={() => {
              if (!open) input.current?.focus()
            }}
          >
            <svg aria-hidden="true" className="icon">
              <use href="#search" />
            </svg>
          </PopoverTrigger>
          <Input
            ref={input}
            inputMode="search"
            aria-label="查找模型"
            role="combobox"
            aria-autocomplete="list"
            aria-controls={uid}
            aria-expanded={open}
            aria-activedescendant={open && filtered.length ? uid + '-' + active : undefined}
            value={draft}
            onFocus={(event) => {
              event.target.select()
              show()
            }}
            onClick={() => {
              if (!open) show()
            }}
            onChange={(event) => {
              const text = event.target.value
              setDraft(text)
              if (!(event.nativeEvent as InputEvent).isComposing) show(text)
            }}
            onCompositionEnd={(event) => show(event.currentTarget.value)}
            onKeyDown={(event) => {
              if (event.nativeEvent.isComposing) return
              if (event.key === 'Escape') {
                event.preventDefault()
                close()
              }
              if (event.key === 'Tab') close()
              if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
                event.preventDefault()
                if (!open) show()
                else if (filtered.length)
                  setActive(
                    (active + (event.key === 'ArrowDown' ? 1 : -1) + filtered.length) % filtered.length,
                  )
              }
              if (event.key === 'Enter' && open) {
                event.preventDefault()
                if (filtered[active]) select(filtered[active])
              }
            }}
          />
        </div>
        <PopoverContent
          align="start"
          className="max-w-[calc(100vw-1.5rem)] p-1"
          initialFocus={false}
          finalFocus={false}
          aria-label="可选模型"
        >
          <div id={uid} role="listbox" aria-label="可选模型" className="grid">
            {filtered.map((model, i) => (
              <Button
                id={uid + '-' + i}
                key={model}
                variant={active === i ? 'secondary' : 'ghost'}
                className="justify-between"
                role="option"
                aria-selected={model === selected}
                tabIndex={-1}
                onMouseDown={(event) => event.preventDefault()}
                onPointerMove={() => setActive(i)}
                onClick={() => select(model)}
              >
                {model}
                {model === selected && <small>最近使用</small>}
              </Button>
            ))}
            {!filtered.length && <p className="p-2 text-muted-foreground">没有匹配的模型</p>}
          </div>
        </PopoverContent>
      </Popover>
      <output>当前使用{selected}</output>
    </motion.section>
  )
}
