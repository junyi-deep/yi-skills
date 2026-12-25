import { buttonVariants } from '@/components/ui/button'
export default function SiteHeader({ current }: { current: string }) {
  return (
    <header className="site-header">
      <nav aria-label="站点导航">
        {[
          ['home', '拾页'],
          ['guide', '使用指南'],
        ].map(([id, label]) => (
          <a
            key={id}
            className={buttonVariants({ variant: 'link' })}
            href={'../' + id + '/'}
            aria-current={current === id ? 'page' : undefined}
          >
            {label}
          </a>
        ))}
      </nav>
    </header>
  )
}
