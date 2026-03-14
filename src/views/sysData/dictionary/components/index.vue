<script lang="ts" setup>
import type { ActionItem, BasicColumn } from '@jnpf/ui/vxeTable';

import { useMessage } from '@jnpf/hooks';
import { BasicDrawer, useDrawerInner } from '@jnpf/ui/drawer';
import { useModal } from '@jnpf/ui/modal';
import { BasicVxeTable, TableAction, useVxeTable } from '@jnpf/ui/vxeTable';
import { downloadByUrl } from '@jnpf/utils';

import { delDictionaryType, exportData, getDictionaryType } from '#/api/systemData/dictionary';
import { $t } from '#/locales';
import { useBaseStore } from '#/store';

import BasicForm from './Form.vue';

const { createMessage } = useMessage();
const baseStore = useBaseStore();
const [registerDrawer] = useDrawerInner();
const [registerForm, { openModal: openFormModal }] = useModal();
const columns: BasicColumn[] = [
  { title: '名称', dataIndex: 'fullName' },
  { title: '编码', dataIndex: 'enCode' },
  { title: '排序', dataIndex: 'sortCode', width: 70, align: 'center' },
  { title: '是否树', dataIndex: 'isTree', width: 70, align: 'center', slots: { default: 'isTree' } },
];
const [registerTable, { reload }] = useVxeTable({
  api: getDictionaryType,
  columns,
  pagination: false,
  isTreeTable: true,
  actionColumn: {
    width: 150,
    title: '操作',
    dataIndex: 'action',
  },
});

function addOrUpdateHandle(id = '') {
  openFormModal(true, { id });
}
function getTableActions(record): ActionItem[] {
  if (record.id === '0' || record.id === '1') return [];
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
    {
      label: $t('common.exportText'),
      modelConfirm: {
        onOk: handleExport.bind(null, record.id),
        content: '您确定要导出该字典分类, 是否继续?',
      },
    },
  ];
}
function handleDelete(id) {
  delDictionaryType(id).then((res) => {
    createMessage.success(res.msg);
    baseStore.setDictionaryList();
    reload();
  });
}
function handleExport(id) {
  exportData(id).then((res) => {
    downloadByUrl({ url: res.data.url });
  });
}
</script>
<template>
  <BasicDrawer v-bind="$attrs" @register="registerDrawer" title="字典分类管理" width="700px" class="full-drawer" destroy-on-close>
    <BasicVxeTable @register="registerTable">
      <template #tableTitle>
        <a-button type="primary" pre-icon="icon-ym icon-ym-btn-add" @click="addOrUpdateHandle()">{{ $t('common.addText') }}</a-button>
        <jnpf-upload-btn url="/api/system/DictionaryData/Actions/Import" accept=".bdd" @on-success="reload" />
      </template>
      <template #isTree="{ record }">
        <a-tag :color="record.isTree == 1 ? 'success' : 'error'">{{ record.isTree == 1 ? '是' : '否' }}</a-tag>
      </template>
      <template #action="{ record }">
        <TableAction :actions="getTableActions(record)" />
      </template>
    </BasicVxeTable>
  </BasicDrawer>
  <BasicForm @register="registerForm" @reload="reload" />
</template>
