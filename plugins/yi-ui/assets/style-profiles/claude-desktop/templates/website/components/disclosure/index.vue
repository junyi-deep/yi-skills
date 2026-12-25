<script setup lang="ts">
import { motion } from 'motion-v'
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from '@/components/ui/accordion'
import { chapters, enter } from '../../site'
defineProps<{ chapter: keyof typeof chapters; reduced: boolean }>()
</script>
<template>
  <Accordion type="single" collapsible>
    <AccordionItem
      v-for="[label, body] in chapters[chapter]"
      :key="label"
      :value="label"
      class="border-b border-border"
    >
      <AccordionTrigger
        class="items-center rounded-none px-0 py-5 text-base font-medium hover:text-primary hover:no-underline"
        >{{ label }}</AccordionTrigger
      >
      <AccordionContent
        ><motion.p
          :initial="enter(reduced)"
          :animate="{ opacity: 1, y: 0 }"
          :transition="{ duration: reduced ? 0 : 0.18 }"
          class="pb-2 text-[15px] leading-7 text-muted-foreground"
          >{{ body }}</motion.p
        ></AccordionContent
      >
    </AccordionItem>
  </Accordion>
</template>
