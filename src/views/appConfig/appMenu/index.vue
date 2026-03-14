<script setup lang="ts">
import appMenu from '../../permission/menu/index.vue';

defineOptions({ name: 'AppConfigAppMenu' });
</script>
<template>
  <appMenu :is-system="false" />
</template>
