import { motion } from 'motion/react'
import { buttonVariants } from '@/components/ui/button'
import { navigation, serif } from '../../site'
export default function SiteHeader({
  current,
  reduced,
}: {
  current: 'home' | 'guide'
  reduced: boolean
}) {
  return (
    <header className="site-header mx-auto max-w-[1160px] px-5 md:px-10">
      <nav
        aria-label="站点导航"
        className="flex items-center justify-between border-b border-border py-4"
      >
        {navigation.map(([id, label]) => (
          <a
            key={id}
            href={'../' + id + '/'}
            aria-current={id === current ? 'page' : undefined}
            className={buttonVariants({
              variant: 'ghost',
              className:
                'relative h-11 rounded-xl ' +
                (id === 'home' ? serif + ' text-[23px] font-semibold' : 'text-sm'),
            })}
          >
            {label}
            {id === current && (
              <motion.span
                className="absolute inset-x-3 bottom-1 h-px origin-left bg-primary"
                initial={reduced ? false : { scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: reduced ? 0 : 0.22 }}
              />
            )}
          </a>
        ))}
      </nav>
    </header>
  )
}
