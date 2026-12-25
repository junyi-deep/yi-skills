<script setup lang="ts">
import { buttonVariants } from '@/components/ui/button'
defineProps<{ current: string }>()
</script>
<template>
  <header class="site-header">
    <nav aria-label="站点导航">
      <a
        v-for="[id, label] in [
          ['home', '拾页'],
          ['guide', '使用指南'],
        ]"
        :key="id"
        :class="buttonVariants({ variant: 'link' })"
        :href="'../' + id + '/'"
        :aria-current="current === id ? 'page' : undefined"
        >{{ label }}</a
      >
    </nav>
  </header>
</template>
