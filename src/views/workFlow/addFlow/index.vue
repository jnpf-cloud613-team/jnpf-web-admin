<script lang="ts" setup>
import { onMounted } from 'vue';
import { useRoute } from 'vue-router';

import { usePopup } from '@jnpf/ui/popup';

import FlowParser from '#/views/workFlow/components/FlowParser.vue';

defineOptions({ name: 'WorkFlowAddFlow' });

const [registerFlowParser, { openPopup: openFlowParser }] = usePopup();

function init() {
  const route = useRoute();
  const flowId = route.params.id as string;
  const data = {
    id: '',
    flowId,
    opType: '-1',
    hideCancelBtn: true,
    hideSaveBtn: true,
  };
  openFlowParser(true, data);
}

onMounted(() => {
  init();
});
</script>

<template>
  <div class="jnpf-content-wrapper bg-white">
    <FlowParser @register="registerFlowParser" @reload="init()" />
  </div>
</template>
