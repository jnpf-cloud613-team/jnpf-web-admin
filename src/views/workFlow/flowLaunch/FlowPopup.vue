<script lang="ts" setup>
import { BasicPopup, usePopupInner } from '@jnpf/ui/popup';

import { $t } from '#/locales';

import FlowList from '../flowQuickLaunch/FlowList.vue';

const emit = defineEmits(['register', 'select']);
const [registerPopup, { closePopup }] = usePopupInner(init);

function init() {}

function onSelect(data) {
  emit('select', data);
  closePopup();
}
</script>
<template>
  <BasicPopup v-bind="$attrs" @register="registerPopup" :title="$t('routes.workFlow-addFlow')" class="full-popup" destroy-on-close>
    <FlowList @select="onSelect" />
  </BasicPopup>
</template>
