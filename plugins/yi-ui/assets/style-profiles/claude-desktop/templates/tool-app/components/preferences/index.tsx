import { motion } from 'motion/react'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Label } from '@/components/ui/label'
import { themes, movements, instant, spring, type View } from '../../desk'
export default function Preferences({ s, desk }: View) {
  return (
    <div className="space-y-4">
      {(['theme', 'motion'] as const).map((key) => (
        <div key={key} className="flex flex-wrap items-center justify-between gap-2">
          <span id={key + '-name'}>{key === 'theme' ? '颜色主题' : '动效'}</span>
          <RadioGroup
            aria-labelledby={key + '-name'}
            id={key}
            value={s[key]}
            onValueChange={(v) =>
              desk.choose(key === 'theme' ? String(v) : s.theme, key === 'motion' ? String(v) : s.motion)
            }
            className="flex w-fit gap-0.5 rounded-xl bg-muted p-1"
          >
            {(key === 'theme' ? themes : movements).map(([value, label]) => (
              <div key={value} className="relative">
                {value === s[key] && (
                  <motion.span
                    layoutId={s.reduced ? undefined : key}
                    transition={s.reduced ? instant : spring}
                    className="absolute inset-0 rounded-lg bg-card shadow-xs"
                  />
                )}
                <Label
                  htmlFor={key + '-' + value}
                  className="relative grid h-7 cursor-pointer place-items-center rounded-lg px-3 text-[13px] has-focus-visible:outline-2 has-focus-visible:outline-ring pointer-coarse:h-11"
                >
                  {label}
                  <RadioGroupItem
                    id={key + '-' + value}
                    value={value}
                    aria-label={label}
                    className="absolute! inset-0! h-full! w-full! cursor-pointer opacity-0 after:inset-0!"
                  />
                </Label>
              </div>
            ))}
          </RadioGroup>
        </div>
      ))}
    </div>
  )
}
