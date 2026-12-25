import { useState } from 'react'
import { motion } from 'motion/react'
import { Check, ChevronsUpDown } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { layouts, control, entrance, type View } from '../../desk'
export default function Combobox({ desk, s }: View) {
  const [open, setOpen] = useState(false)
  const [filtered, setFiltered] = useState(false)
  const [active, setActive] = useState(-1)
  const rows = layouts.filter((x) => !filtered || x.label.includes(s.layoutText.trim()))
  function select(label: string) {
    desk.setLayout(label)
    setOpen(false)
    setFiltered(false)
  }
  return (
    <div className="relative">
      <Input
        role="combobox"
        id="layout"
        aria-label="默认布局"
        aria-expanded={open}
        aria-controls="layouts"
        aria-autocomplete="list"
        autoComplete="off"
        aria-invalid={s.invalid}
        aria-activedescendant={open && rows[active] ? 'option-' + active : undefined}
        className={control + ' pr-9'}
        value={s.layoutText}
        onFocus={() => setOpen(true)}
        onClick={() => setOpen(true)}
        onBlur={() => {
          setOpen(false)
          setFiltered(false)
        }}
        onChange={(e) => {
          desk.setLayout(e.target.value)
          setFiltered(true)
          setOpen(true)
          setActive(-1)
        }}
        onKeyDown={(e) => {
          if (e.nativeEvent.isComposing) return
          if (e.key === 'Escape') {
            setOpen(false)
            desk.setLayout(layouts.find((item) => item.id === s.workspace.layout)!.label)
          }
          if (e.key === 'Enter' && open && rows.length) {
            e.preventDefault()
            select(rows[active]?.label || rows[0].label)
          }
          if (['ArrowUp', 'ArrowDown'].includes(e.key) && rows.length) {
            e.preventDefault()
            setOpen(true)
            setActive(
              e.key === 'ArrowDown'
                ? (active + 1) % rows.length
                : active < 1
                  ? rows.length - 1
                  : active - 1,
            )
          }
        }}
      />
      <ChevronsUpDown
        aria-hidden
        className="pointer-events-none absolute top-2.5 right-3 size-4 text-muted-foreground"
      />
      {open && (
        <motion.div
          role="listbox"
          aria-label="可选布局"
          id="layouts"
          initial={entrance(s.reduced)}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: s.reduced ? 0 : 0.12 }}
          className="absolute top-full z-20 mt-1 w-full rounded-xl border border-border bg-popover p-1 shadow-[var(--yi-shadow-float)]"
        >
          {!rows.length && <p className="p-2 text-sm text-muted-foreground">没有匹配的布局</p>}
          {rows.map((item, i) => (
            <Button
              key={item.id}
              role="option"
              tabIndex={-1}
              id={'option-' + i}
              data-tip={item.hint}
              aria-selected={s.workspace.layout === item.id}
              variant="ghost"
              className={
                'h-9 w-full justify-between px-3 pointer-coarse:h-11 ' +
                (i === active ? 'bg-accent' : '')
              }
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => select(item.label)}
            >
              {item.label}
              {s.workspace.layout === item.id && <Check aria-hidden />}
            </Button>
          ))}
        </motion.div>
      )}
    </div>
  )
}
