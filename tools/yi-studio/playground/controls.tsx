import React, { useEffect, useRef, useState } from 'react'
import { motion } from 'motion/react'
import { Check, Clipboard, ClipboardX, Copy, type LucideIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogTitle, DialogContent, DialogClose } from '@/components/ui/dialog'
import { Textarea } from '@/components/ui/textarea'

interface Option<Value extends string> {
  id: Value
  title: string
  icon?: LucideIcon
  tip?: string
}

export function Picker<Value extends string>({
  label,
  options,
  selected,
  onChange,
  className = '',
}: {
  label: string
  options: Option<Value>[]
  selected: Value
  onChange: (next: Value) => void
  className?: string
}) {
  const key = React.useId()
  return (
    <div
      role="group"
      className={'yi-picker ' + className}
      aria-label={label}
      onKeyDown={(e) => {
        const step = ['ArrowLeft', 'ArrowUp'].includes(e.key)
          ? -1
          : ['ArrowRight', 'ArrowDown'].includes(e.key)
            ? 1
            : 0
        if (!step) return
        e.preventDefault()
        const offset = options.findIndex((item) => item.id === selected) + step
        const index = (offset + options.length) % options.length
        onChange(options[index].id)
        e.currentTarget.querySelectorAll('button')[index].focus()
      }}
    >
      {options.map(({ id, title, icon: Icon, tip }) => (
        <Button
          key={id}
          variant="ghost"
          className="yi-option"
          aria-pressed={selected === id}
          aria-label={title}
          data-tip={tip}
          onClick={() => onChange(id)}
        >
          {id === selected && (
            <motion.span
              layoutId={key}
              className="yi-selected"
              transition={{ type: 'spring', stiffness: 530, damping: 40 }}
              aria-hidden="true"
            />
          )}
          {Icon && <Icon aria-hidden="true" />}
          <span>{title}</span>
        </Button>
      ))}
    </div>
  )
}

export function CopyControl({ value, source = false }: { value: string; source?: boolean }) {
  const [state, setState] = useState<'idle' | 'busy' | 'ok' | 'error'>('idle')
  const manual = useRef<HTMLTextAreaElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const label = source ? '复制源码' : '复制安装命令'
  const tip = { idle: label, busy: '正在复制', ok: '已复制', error: '复制失败，请手动复制' }[state]
  const Icon = { idle: source ? Copy : Clipboard, busy: Clipboard, ok: Check, error: ClipboardX }[
    state
  ]

  useEffect(() => {
    if (state === 'ok') {
      const timer = window.setTimeout(() => setState('idle'), 1800)
      return () => window.clearTimeout(timer)
    }
  }, [state])

  async function copy() {
    if (state === 'busy') return
    setState('busy')
    try {
      await navigator.clipboard.writeText(value)
      setState('ok')
    } catch {
      setState('error')
    }
  }

  return (
    <>
      <Button
        variant={source ? 'ghost' : 'default'}
        ref={trigger}
        className="yi-copy"
        data-state={state}
        data-tip={tip}
        aria-label={label}
        onClick={copy}
        aria-busy={state === 'busy'}
      >
        <motion.span
          key={state}
          initial={state === 'idle' ? false : { opacity: 0, y: 2 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.13 }}
          aria-hidden="true"
        >
          <Icon />
        </motion.span>
        <span className="yi-copy-label">{state === 'ok' ? '已复制' : label}</span>
      </Button>
      <span className="sr-only" role="status">
        {state === 'idle' ? '' : tip}
      </span>
      <Dialog
        open={state === 'error'}
        onOpenChange={(open) => {
          if (!open) setState('idle')
        }}
      >
        <DialogContent
          initialFocus={manual}
          finalFocus={trigger}
          showCloseButton={false}
          className="yi-fallback"
          aria-label="手动复制"
        >
          <DialogTitle>复制失败，请手动复制</DialogTitle>
          <Textarea
            ref={manual}
            aria-label={source ? '组件源码' : '安装命令'}
            readOnly
            value={value}
            rows={source ? 10 : 3}
            onFocus={(event) => event.currentTarget.select()}
          />
          <DialogClose render={<Button variant="outline" />}>关闭</DialogClose>
        </DialogContent>
      </Dialog>
    </>
  )
}

export function SourcePane({ code, filename }: { code: string; filename: string }) {
  return (
    <div className="yi-code">
      <div className="yi-code-head flex items-center justify-between">
        <span className="truncate">示例源码 · {filename}</span>
        <CopyControl key={filename} value={code} source />
      </div>
      <pre tabIndex={0} aria-label="源码内容">
        <code>
          {code.split('\n').map((line, index) => (
            <span key={index} data-line={index + 1}>
              {line}
              {'\n'}
            </span>
          ))}
        </code>
      </pre>
    </div>
  )
}
