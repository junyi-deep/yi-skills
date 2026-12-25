<script setup lang="ts">
import { onMounted } from 'vue'
import { Button } from '@/components/ui/button'
import { register } from './controller.js'
onMounted(register)
</script>
<template>
  <component :is="'yi-usage'">
    <Button
      class="usage-button"
      popovertarget="usage-popover"
      data-tip="查看用量与重置时间"
      type="button"
      variant="ghost"
    >
      <svg viewBox="0 0 32 32" aria-hidden="true">
        <circle cx="16" cy="16" r="13" />
        <circle cx="16" cy="16" r="8" />
        <circle cx="16" cy="16" r="13" pathLength="100" />
        <circle cx="16" cy="16" r="8" pathLength="100" />
      </svg>
      <svg class="icon usage-alert" aria-hidden="true" hidden="">
        <use href="#yi-icon-warning" />
      </svg>
    </Button>
    <section popover="auto" id="usage-popover" aria-label="用量摘要" class="usage-panel">
      <header>
        <strong>用量摘要</strong>
        <small>演示数据</small>
      </header>
      <div class="periods" />
      <nav aria-label="工作台选项">
        <a href="../focus/">
          <svg class="icon" aria-hidden="true"><use href="#yi-icon-focus" /></svg>
          专注输入
        </a>
        <a href="../settings/">
          <svg class="icon" aria-hidden="true"><use href="#yi-icon-sliders" /></svg>
          工作台设置
        </a>
      </nav>
    </section>
  </component>
</template>
