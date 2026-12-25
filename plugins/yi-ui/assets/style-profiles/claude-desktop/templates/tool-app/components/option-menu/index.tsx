import { motion } from 'motion/react'
import { ChevronDown } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
} from '@/components/ui/dropdown-menu'
import { modes, menuClass, type View } from '../../desk'
export default function OptionMenu({ s, desk }: View) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            variant="ghost"
            className="group h-8 gap-1 rounded-lg px-2 text-[13px] font-medium pointer-coarse:h-11"
          />
        }
        aria-label={s.mode.title + ' · ' + s.mode.model}
        data-tip="切换回复方式"
      >
        {s.mode.model}
        <ChevronDown
          className="size-3.5 transition-transform group-aria-expanded:rotate-180 motion-reduce:transition-none"
          aria-hidden
        />
      </DropdownMenuTrigger>
      <DropdownMenuContent aria-label="回复方式" align="end" side="top" className={menuClass}>
        <motion.div
          initial={s.reduced ? false : { opacity: 0, scale: 0.97, y: 4 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: s.reduced ? 0 : 0.145 }}
        >
          <DropdownMenuRadioGroup
            value={s.mode.id}
            onValueChange={(value) => desk.selectMode(String(value))}
          >
            {modes.map((item) => (
              <DropdownMenuRadioItem
                closeOnClick
                key={item.id}
                value={item.id}
                data-tip={'使用' + item.title + '回复方式'}
                className="rounded-[10px] py-2.5 ps-3 pe-8"
              >
                <span className="grid gap-0.5">
                  <span>
                    {item.model} · {item.title}
                  </span>
                  <span className="text-xs text-muted-foreground">{item.detail}</span>
                </span>
              </DropdownMenuRadioItem>
            ))}
          </DropdownMenuRadioGroup>
        </motion.div>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
