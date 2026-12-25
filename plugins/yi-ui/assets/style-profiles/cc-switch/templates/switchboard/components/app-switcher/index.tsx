import { Button } from '@/components/ui/button'
import { Asterisk, Brain, SquareTerminal } from 'lucide-react'
import { apps, type AppId } from '../../catalog'

const icons = { claude: Asterisk, codex: SquareTerminal, dsh: Brain }
const colors = { claude: 'text-primary', codex: 'text-foreground', dsh: 'text-[color:var(--yi-direct)]' }

export default function AppSwitcher({ active, onChoose }: { active: AppId; onChoose: (id: AppId) => void }) {
  return (
    <nav
      className="flex gap-1 rounded-xl bg-[var(--yi-rail)] p-1 md:flex-col md:bg-transparent md:p-0"
      aria-label="切换应用"
    >
      {apps.map(({ id, label, short }) => {
        const Icon = icons[id]
        return (
          <Button
            key={id}
            data-app={id}
            type="button"
            variant="ghost"
            aria-label={label}
            data-tip={'管理 ' + label + ' 的供应商'}
            aria-pressed={active === id}
            onClick={() => onChoose(id)}
            className={
              'h-9 min-w-0 flex-1 justify-center gap-1.5 rounded-lg px-1 text-xs font-medium motion-reduce:transition-none md:flex-none md:justify-start md:gap-2.5 md:px-2.5 md:text-sm pointer-coarse:min-h-11 ' +
              (active === id
                ? 'bg-[var(--yi-selected)] text-foreground hover:bg-[var(--yi-selected)]'
                : 'text-muted-foreground hover:bg-[var(--yi-hover)]')
            }
          >
            <Icon aria-hidden="true" className={'size-4 shrink-0 ' + colors[id]} />
            <span className="hidden md:inline">{label}</span>
            <span className="md:hidden">{short}</span>
          </Button>
        )
      })}
    </nav>
  )
}
