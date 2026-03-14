<script lang="ts" setup>
import { nextTick } from 'vue';

import { BasicModal, useModalInner } from '@jnpf/ui/modal';
import { BasicVxeTable, useVxeTable } from '@jnpf/ui/vxeTable';

import { getActionList } from '#/api/permission/action';
import { $t } from '#/locales';

const emit = defineEmits(['register', 'change']);
const [registerModal, { closeModal }] = useModalInner(init);
const [registerTable, { getForm, getSelectRows, clearSelectedRowKeys }] = useVxeTable({
  api: getActionList,
  columns: [
    { title: '动作编码', dataIndex: 'enCode' },
    { title: '动作名称', dataIndex: 'fullName' },
  ],
  useSearchForm: true,
  formConfig: {
    baseColProps: { span: 8 },
    schemas: [
      {
        field: 'keyword',
        label: $t('common.keyword'),
        component: 'Input',
        componentProps: {
          placeholder: $t('common.enterKeyword'),
          submitOnPressEnter: true,
        },
      },
    ],
  },
  tableSetting: { size: false, setting: false },
  immediate: false,
  rowSelection: { type: 'checkbox' },
});
function init() {
  getForm().resetFields();
  nextTick(() => {
    clearSelectedRowKeys();
  });
}
function handleSubmit() {
  const selectedData = getSelectRows();
  emit('change', selectedData);
  closeModal();
}
</script>
<template>
  <BasicModal v-bind="$attrs" @register="registerModal" title="选择动作" @ok="handleSubmit" :width="800" class="jnpf-list-modal">
    <BasicVxeTable @register="registerTable" class="jnpf-sub-table" />
  </BasicModal>
</template>
