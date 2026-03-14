<script lang="ts" setup>
import type { ActionItem, BasicColumn } from '@jnpf/ui/vxeTable';

import { useMessage } from '@jnpf/hooks';
import { useModal } from '@jnpf/ui/modal';
import { BasicVxeTable, TableAction, useVxeTable } from '@jnpf/ui/vxeTable';

import { delSignature, getSignatureList } from '#/api/system/signature';
import { $t } from '#/locales';

import Form from './Form.vue';

defineOptions({ name: 'TemplateCenterSignature' });

const { createMessage } = useMessage();
const [registerForm, { openModal: openFormModal }] = useModal();

const columns: BasicColumn[] = [
  { title: '名称', dataIndex: 'fullName', minWidth: 200 },
  { title: '编码', dataIndex: 'enCode', width: 200 },
  { title: '授权人', dataIndex: 'userIds', minWidth: 100 },
  { title: '创建时间', dataIndex: 'creatorTime', width: 150, format: 'date|YYYY-MM-DD HH:mm:ss' },
];

const [registerTable, { reload }] = useVxeTable({
  api: getSignatureList,
  columns,
  useSearchForm: true,
  formConfig: {
    schemas: [
      {
        field: 'keyword',
        label: $t('common.keyword'),
        component: 'Input',
        componentProps: { placeholder: $t('common.enterKeyword'), submitOnPressEnter: true },
      },
      {
        field: 'userId',
        label: '授权人',
        component: 'UserSelect',
      },
    ],
  },
  actionColumn: {
    width: 100,
    title: '操作',
    dataIndex: 'action',
  },
});

function getTableActions(record): ActionItem[] {
  return [
    {
      label: $t('common.editText'),
      onClick: addOrUpdateHandle.bind(null, record.id),
    },
    {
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
  delSignature(id).then((res) => {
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
          <template #action="{ record }">
            <TableAction :actions="getTableActions(record)" />
          </template>
        </BasicVxeTable>
      </div>
      <Form @register="registerForm" @reload="reload" />
    </div>
  </div>
</template>
