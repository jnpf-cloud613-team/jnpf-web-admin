<script setup lang="ts">
import appResource from '../../permission/resource/index.vue';

defineOptions({ name: 'AppConfigAppResource' });
</script>
<template>
  <appResource :is-system="false" />
</template>
