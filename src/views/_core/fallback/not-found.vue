<script lang="ts" setup>
import { computed } from 'vue';

import { Fallback } from '@vben/common-ui';

import { getJnpfAppEnCode, getRealJnpfAppEnCode } from '#/utils/jnpf';

defineOptions({ name: 'Fallback404Demo' });

const appEnCode = getJnpfAppEnCode();

const getShowBack = computed(() => {
  return !['teamwork', 'workFlow'].includes(appEnCode) && appEnCode === getRealJnpfAppEnCode();
});
</script>

<template>
  <Fallback status="404" :show-back="getShowBack" />
</template>
