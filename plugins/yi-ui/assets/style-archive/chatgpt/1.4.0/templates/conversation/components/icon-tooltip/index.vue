<script setup lang="ts">
import { onMounted } from 'vue'
import { ensureTips } from './controller.js'
onMounted(ensureTips)
</script>
<template><slot /></template>
