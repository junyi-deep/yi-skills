<script setup lang="ts">
import { motion } from 'motion-v'
import { ChevronDown } from '@lucide/vue'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
} from '@/components/ui/dropdown-menu'
import { modes, menuClass, type View } from '../../desk'
defineProps<View>()
</script>
<template>
  <DropdownMenu>
    <DropdownMenuTrigger as-child>
      <Button
        variant="ghost"
        :aria-label="'回复方式 · ' + s.mode.title + ' · ' + s.mode.model"
        data-tip="切换回复方式"
        class="group h-8 gap-1 rounded-lg px-2 text-[13px] font-medium pointer-coarse:h-11"
        >{{ s.mode.model
        }}<ChevronDown
          class="size-3.5 transition-transform group-aria-expanded:rotate-180 motion-reduce:transition-none"
          aria-hidden="true"
      /></Button>
    </DropdownMenuTrigger>
    <DropdownMenuContent aria-label="回复方式" align="end" side="top" :class="menuClass">
      <motion.div
        :initial="s.reduced ? false : { opacity: 0, scale: 0.97, y: 4 }"
        :animate="{ opacity: 1, scale: 1, y: 0 }"
        :transition="{ duration: s.reduced ? 0 : 0.145 }"
      >
        <DropdownMenuRadioGroup
          :model-value="s.mode.id"
          @update:model-value="(value) => desk.selectMode(String(value))"
        >
          <DropdownMenuRadioItem
            v-for="item in modes"
            :key="item.id"
            :value="item.id"
            :data-tip="'使用' + item.title + '回复方式'"
            class="rounded-[10px] py-2.5 ps-3 pe-8"
          >
            <span class="grid gap-0.5"
              ><span>{{ item.model }} · {{ item.title }}</span
              ><span class="text-xs text-muted-foreground">{{ item.detail }}</span></span
            >
          </DropdownMenuRadioItem>
        </DropdownMenuRadioGroup></motion.div
      >
    </DropdownMenuContent></DropdownMenu
  >
</template>
