<script lang="ts" setup>
import { onMounted, ref } from 'vue';

import { getSignatureSelector } from '#/api/system/signature';

defineOptions({ inheritAttrs: false });
defineProps(['activeData']);

const options = ref([]);

function getOptions() {
  getSignatureSelector().then((res) => {
    options.value = res?.data?.list || [];
  });
}

onMounted(() => getOptions());
</script>
<template>
  <a-form-item label="选择签章">
    <jnpf-select v-model:value="activeData.ableIds" show-search multiple :options="options" />
  </a-form-item>
</template>
