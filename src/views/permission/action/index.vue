<script lang="ts" setup>
import type { ActionItem, BasicColumn, FormProps } from '@jnpf/ui/vxeTable';

import { useMessage } from '@jnpf/hooks';
import { useModal } from '@jnpf/ui/modal';
import { BasicVxeTable, TableAction, useVxeTable } from '@jnpf/ui/vxeTable';

import { delAction, getActionList } from '#/api/permission/action';
import { $t } from '#/locales';

import Form from './Form.vue';

defineOptions({ name: 'PermissionAction' });

const { createMessage } = useMessage();
const [registerForm, { openModal: openFormModal }] = useModal();

const columns: BasicColumn[] = [
  { title: '动作名称', dataIndex: 'fullName', minWidth: 200 },
  { title: '动作编码', dataIndex: 'enCode', width: 150 },
  { title: '状态', dataIndex: 'type', width: 70, slots: { default: 'type' } },
];
const [registerTable, { reload }] = useVxeTable({
  api: getActionList,
  columns,
  useSearchForm: true,
  formConfig: getFormConfig(),
  actionColumn: {
    width: 100,
    title: '操作',
    dataIndex: 'action',
  },
});

function getFormConfig(): Partial<FormProps> {
  return {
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
  };
}
function getTableActions(record): ActionItem[] {
  return [
    {
      disabled: record.type !== 1,
      label: $t('common.editText'),
      onClick: addOrUpdateHandle.bind(null, record.id),
    },
    {
      disabled: record.type !== 1,
      label: $t('common.delText'),
      color: 'error',
      modelConfirm: {
        onOk: handleDelete.bind(null, record.id),
      },
    },
  ];
}
function addOrUpdateHandle(id = '') {
  openFormModal(true, { id });
}
function handleDelete(id) {
  delAction(id).then((res) => {
    createMessage.success(res.msg);
    reload();
  });
}
</script>
<template>
  <div class="jnpf-content-wrapper">
    <div class="jnpf-content-wrapper-center">
      <div class="jnpf-content-wrapper-content">
        <BasicVxeTable @register="registerTable">
          <template #tableTitle>
            <a-button type="primary" pre-icon="icon-ym icon-ym-btn-add" @click="addOrUpdateHandle()">{{ $t('common.addText') }}</a-button>
          </template>
          <template #type="{ record }">
            <a-tag :color="record.type == 1 ? 'success' : 'processing'">{{ record.type == 1 ? '自定义' : '系统' }}</a-tag>
          </template>
          <template #action="{ record }">
            <TableAction :actions="getTableActions(record)" />
          </template>
        </BasicVxeTable>
      </div>
    </div>
    <Form @register="registerForm" @reload="reload" />
  </div>
</template>
