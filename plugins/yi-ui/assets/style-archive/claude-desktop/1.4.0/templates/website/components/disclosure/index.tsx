import { type ReactNode } from 'react'
import { buttonVariants } from '@/components/ui/button'
type Props = { label: string; name?: string; children: ReactNode }
export default function Disclosure({ label, name, children }: Props) {
  return (
    <details className="disclosure" name={name}>
      <summary className={buttonVariants({ variant: 'ghost', className: 'w-full justify-between' })}>
        {label}
      </summary>
      {children}
    </details>
  )
}
