import { useState } from 'react'
import { motion } from 'motion/react'
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from '@/components/ui/accordion'
import { chapters, enter } from '../../site'
export default function Disclosure({
  chapter,
  reduced,
}: {
  chapter: keyof typeof chapters
  reduced: boolean
}) {
  const [open, setOpen] = useState<string[]>([])
  return (
    <Accordion value={open} onValueChange={setOpen}>
      {chapters[chapter].map(([label, body]) => (
        <AccordionItem key={label} value={label} className="border-b border-border">
          <AccordionTrigger
            className="items-center rounded-none px-0 py-5 text-base font-medium hover:text-primary hover:no-underline"
            data-tip={(open.includes(label) ? '收起：' : '展开：') + label}
          >
            {label}
          </AccordionTrigger>
          <AccordionContent>
            <motion.p
              initial={enter(reduced)}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: reduced ? 0 : 0.18 }}
              className="pb-2 text-[15px] leading-7 text-muted-foreground"
            >
              {body}
            </motion.p>
          </AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  )
}
