<script setup lang="ts">
import { motion } from 'motion-v'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Label } from '@/components/ui/label'
import { themes, movements, instant, spring, type View } from '../../desk'
defineProps<View>()
const names = ['theme', 'motion'] as const
</script>
<template>
  <div class="space-y-4">
    <div v-for="key in names" :key="key" class="flex flex-wrap items-center justify-between gap-2">
      <span :id="key + '-name'">{{ key === 'theme' ? '颜色主题' : '动效' }}</span>
      <RadioGroup
        :aria-labelledby="key + '-name'"
        orientation="horizontal"
        :id="key"
        :model-value="s[key]"
        @update:model-value="
          (v) =>
            desk.choose(key === 'theme' ? String(v) : s.theme, key === 'motion' ? String(v) : s.motion)
        "
        class="flex w-fit gap-0.5 rounded-xl bg-muted p-1"
      >
        <div
          v-for="[value, label] in key === 'theme' ? themes : movements"
          :key="value"
          class="relative"
        >
          <motion.span
            v-if="value === s[key]"
            :layout-id="s.reduced ? undefined : key"
            :transition="s.reduced ? instant : spring"
            class="absolute inset-0 rounded-lg bg-card shadow-xs"
          />
          <Label
            :for="key + '-' + value"
            class="relative grid h-7 cursor-pointer place-items-center rounded-lg px-3 text-[13px] has-focus-visible:outline-2 has-focus-visible:outline-ring pointer-coarse:h-11"
            >{{ label }}
            <RadioGroupItem
              :id="key + '-' + value"
              :value="value"
              :aria-label="label"
              class="absolute! inset-0! h-full! w-full! cursor-pointer opacity-0 after:inset-0!"
          /></Label>
        </div>
      </RadioGroup>
    </div>
  </div>
</template>
