import { Button } from '@/components/ui/button'
import { Layers, Route, Zap } from 'lucide-react'
import { modes, tones, type Mode } from '../../catalog'
const icons = { direct: Zap, route: Route, stack: Layers }

export default function ModePicker({ active, onChoose }: { active: Mode; onChoose: (id: Mode) => void }) {
  return (
    <div
      role="group"
      aria-label="连接模式"
      className="inline-flex w-full items-center rounded-xl bg-[var(--yi-rail)] p-1 sm:w-auto"
    >
      {modes.map(({ id, label, hint }) => {
        const Icon = icons[id]
        return (
          <Button
            key={id}
            type="button"
            data-mode={id}
            variant="ghost"
            aria-pressed={active === id}
            aria-label={label}
            data-tip={hint}
            onClick={() => onChoose(id)}
            className={
              'h-8 flex-1 gap-1.5 rounded-lg px-2 text-[13px] motion-reduce:transition-none sm:flex-none sm:px-3 pointer-coarse:min-h-11 ' +
              (active === id
                ? 'bg-card font-semibold shadow-sm hover:bg-card ' + tones[id].text
                : 'text-muted-foreground hover:bg-[var(--yi-hover)]')
            }
          >
            <Icon aria-hidden="true" className="size-4" />
            {label}
          </Button>
        )
      })}
    </div>
  )
}
