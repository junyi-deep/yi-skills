'use client'
import { useState } from 'react'
import { ChevronDown } from 'lucide-react'
import { motion } from 'motion/react'
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
} from '@/components/ui/dropdown-menu'
import { curve, itemClass, menuPanel, options, type Option } from '../../appearance'
type Props = {
  id: string
  name: string
  value: string
  items: Option[]
  reduce: boolean
  change: (val: string) => void
}
export default function ChoiceMenu({ id, name, value, items, reduce, change }: Props) {
  const [open, setOpen] = useState(false)
  const label = items.find((x) => x.value === value)?.label
  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger
        id={id}
        data-tip={'更改' + name}
        aria-label={id === 'review' ? name : name + ' ' + label}
        className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg px-2 text-[13px] whitespace-nowrap hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
      >
        {label}
        <motion.span animate={{ rotate: open ? 180 : 0 }} transition={curve(reduce)}>
          <ChevronDown className="size-3.5 text-muted-foreground" aria-hidden />
        </motion.span>
      </DropdownMenuTrigger>
      <DropdownMenuContent className={menuPanel} align="end" aria-label={name}>
        <motion.div
          initial={reduce ? false : { opacity: 0, y: -3, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={curve(reduce)}
        >
          <DropdownMenuRadioGroup value={value} onValueChange={change}>
            {options(items).map(({ group, items }) => (
              <DropdownMenuGroup key={group ?? 'default'}>
                {group && <DropdownMenuLabel>{group}</DropdownMenuLabel>}
                {items.map((item) => (
                  <DropdownMenuRadioItem
                    closeOnClick
                    key={item.value}
                    className={itemClass}
                    data-tip={item.label}
                    value={item.value}
                  >
                    {item.label}
                  </DropdownMenuRadioItem>
                ))}
              </DropdownMenuGroup>
            ))}
          </DropdownMenuRadioGroup>
        </motion.div>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
