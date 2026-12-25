<script setup lang="ts">
import { ref, computed } from 'vue'
import { ChevronDown } from '@lucide/vue'
import { motion } from 'motion-v'
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
} from '@/components/ui/dropdown-menu'
import { curve, itemClass, menuPanel, options, type Option } from '../../appearance'
const props = defineProps<{
  id: string
  name: string
  value: string
  items: Option[]
  reduce: boolean
}>()
const emit = defineEmits<{ change: [value: string] }>()
const label = computed(() => props.items.find((x) => x.value === props.value)?.label)
const open = ref(false)
</script>
<template>
  <DropdownMenu v-model:open="open">
    <DropdownMenuTrigger
      :id="id"
      :data-tip="'更改' + name"
      :aria-label="id === 'review' ? name : name + ' ' + label"
      class="inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg px-2 text-[13px] whitespace-nowrap hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
    >
      {{ label
      }}<motion.span :animate="{ rotate: open ? 180 : 0 }" :transition="curve(reduce)"
        ><ChevronDown class="size-3.5 text-muted-foreground" aria-hidden="true" /></motion.span
    ></DropdownMenuTrigger>
    <DropdownMenuContent :class="menuPanel" align="end" :aria-label="name">
      <motion.div
        :initial="reduce ? false : { opacity: 0, y: -3, scale: 0.98 }"
        :animate="{ opacity: 1, y: 0, scale: 1 }"
        :transition="curve(reduce)"
      >
        <DropdownMenuRadioGroup
          :model-value="value"
          @update:model-value="emit('change', String($event))"
        >
          <DropdownMenuGroup v-for="section in options(items)" :key="section.group ?? 'default'">
            <DropdownMenuLabel v-if="section.group">{{ section.group }}</DropdownMenuLabel>
            <DropdownMenuRadioItem
              v-for="item in section.items"
              :key="item.value"
              :class="itemClass"
              :data-tip="item.label"
              :value="item.value"
              >{{ item.label }}</DropdownMenuRadioItem
            >
          </DropdownMenuGroup>
        </DropdownMenuRadioGroup></motion.div
      ></DropdownMenuContent
    >
  </DropdownMenu>
</template>
