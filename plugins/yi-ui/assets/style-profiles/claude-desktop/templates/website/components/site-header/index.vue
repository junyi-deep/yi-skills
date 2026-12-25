<script setup lang="ts">
import { motion } from 'motion-v'
import { buttonVariants } from '@/components/ui/button'
import { navigation, serif } from '../../site'
defineProps<{ current: 'home' | 'guide'; reduced: boolean }>()
</script>
<template>
  <header class="site-header mx-auto max-w-[1160px] px-5 md:px-10">
    <nav aria-label="站点导航" class="flex items-center justify-between border-b border-border py-4">
      <a
        v-for="[id, label] in navigation"
        :key="id"
        :href="'../' + id + '/'"
        :aria-current="id === current ? 'page' : undefined"
        :class="
          buttonVariants({
            variant: 'ghost',
            class:
              'relative h-11 rounded-xl ' +
              (id === 'home' ? serif + ' text-[23px] font-semibold' : 'text-sm'),
          })
        "
      >
        {{ label }}
        <motion.span
          v-if="id === current"
          class="absolute inset-x-3 bottom-1 h-px origin-left bg-primary"
          :initial="reduced ? false : { scaleX: 0 }"
          :animate="{ scaleX: 1 }"
          :transition="{ duration: reduced ? 0 : 0.22 }"
        />
      </a>
    </nav>
  </header>
</template>
