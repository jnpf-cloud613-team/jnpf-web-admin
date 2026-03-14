<script lang="ts" setup>
import { computed, unref } from 'vue';

import { useAttrs } from '@jnpf/hooks';

import PopupSelect from './PopupSelect.vue';

defineOptions({ inheritAttrs: false, name: 'JnpfPopupTableSelect' });

const attrs = useAttrs({ excludeDefaultKeys: false });

const getBindValue: any = computed(() => unref(attrs));
</script>

<template>
  <PopupSelect v-bind="getBindValue" />
</template>
