<script lang="ts" setup>
import { alignOptions } from '#/utils/constants';

defineOptions({ inheritAttrs: false });
defineProps(['activeData']);
</script>
<template>
  <a-form-item label="分组标题">
    <jnpf-i18n-input v-model:value="activeData.content" v-model:i18n="activeData.contentI18nCode" placeholder="请输入" />
  </a-form-item>
  <a-form-item label="标题提示">
    <jnpf-i18n-input v-model:value="activeData.helpMessage" v-model:i18n="activeData.helpMessageI18nCode" placeholder="请输入" />
  </a-form-item>
  <a-form-item label="标签对齐">
    <jnpf-radio v-model:value="activeData.contentPosition" :options="alignOptions" option-type="button" button-style="solid" class="right-radio" />
  </a-form-item>
</template>
