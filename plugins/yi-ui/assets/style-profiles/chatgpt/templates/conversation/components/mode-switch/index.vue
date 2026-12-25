<script setup lang="ts">
import { Button } from '@/components/ui/button'
</script>
<template>
  <div id="modes" class="mode-switch" role="group" aria-label="工作模式">
    <Button type="button" data-mode="chat" aria-pressed="true" variant="ghost">对话</Button>
    <Button type="button" data-mode="work" aria-pressed="false" variant="ghost">工作</Button>
    <Button type="button" data-mode="code" aria-pressed="false" variant="ghost">代码</Button>
  </div>
</template>
