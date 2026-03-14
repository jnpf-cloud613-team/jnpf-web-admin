<script lang="ts" setup>
import { nextTick, ref } from 'vue';

import { BasicModal, useModalInner } from '@jnpf/ui/modal';

import ConditionMain from '#/components/ColumnDesign/src/components/ConditionMain.vue';

const emit = defineEmits(['register', 'confirm']);
const [registerModal, { closeModal, changeLoading }] = useModalInner(init);
const conditionMainRef = ref();
const valueFieldOptions = ref<any[]>([]);

function init(data) {
  changeLoading(true);
  valueFieldOptions.value = data.valueFieldOptions;
  nextTick(() => {
    conditionMainRef.value?.init(data);
    changeLoading(false);
  });
}
function handleSubmit() {
  const values = conditionMainRef.value?.confirm();
  if (!values) return;
  emit('confirm', values);
  closeModal();
}
</script>
<template>
  <BasicModal v-bind="$attrs" @register="registerModal" title="数据查询设置" :width="700" @ok="handleSubmit" destroy-on-close class="jnpf-condition-modal">
    <ConditionMain ref="conditionMainRef" default-add-empty show-field-value-type :value-field-options="valueFieldOptions" />
  </BasicModal>
</template>
