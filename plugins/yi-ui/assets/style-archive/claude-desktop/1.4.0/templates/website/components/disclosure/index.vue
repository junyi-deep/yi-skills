<script setup lang="ts">
import { buttonVariants } from '@/components/ui/button'
defineProps<{ label: string; name?: string }>()
</script>
<template>
  <details class="disclosure" :name="name">
    <summary :class="buttonVariants({ variant: 'ghost', class: 'w-full justify-between' })">
      {{ label }}
    </summary>
    <slot />
  </details>
</template>
