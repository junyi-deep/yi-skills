<script setup lang="ts">
import { onMounted } from 'vue'
import { Textarea } from '@/components/ui/textarea'
import { Button } from '@/components/ui/button'
import Status from '../../components/status/index.vue'
import { register } from './controller.js'
onMounted(register)
</script>
<template>
  <component :is="'yi-composer'" id="composer">
    <form class="compose">
      <label class="sr-only" for="chat-prompt">输入任务</label>
      <Textarea id="chat-prompt" rows="1" placeholder="有问题，尽管问" />
      <div class="attachments" aria-label="已添加的附件" />
      <div class="compose-bar">
        <input class="sr-only" tabindex="-1" type="file" multiple aria-label="选择附件" />
        <Button type="button" class="quiet attach" aria-label="添加附件" variant="ghost">
          <svg class="icon" aria-hidden="true"><use href="#yi-icon-plus" /></svg>
        </Button>
        <div class="compose-actions">
          <Status />
          <Button
            type="submit"
            class="compose-send"
            disabled=""
            aria-label="发送"
            data-tip="输入任务或添加附件后发送"
            variant="ghost"
          >
            <svg class="icon" aria-hidden="true"><use href="#yi-icon-arrow" /></svg>
          </Button>
        </div>
      </div>
    </form>
  </component>
</template>
