<script lang="ts" setup>
import type { ActionItem, BasicColumn } from '@jnpf/ui/vxeTable';

import { onMounted, reactive } from 'vue';
import { useRoute } from 'vue-router';

import { useMessage } from '@jnpf/hooks';
import { useModal } from '@jnpf/ui/modal';
import { BasicVxeTable, TableAction, useVxeTable } from '@jnpf/ui/vxeTable';

import { delDictionaryData, getDictionaryDataList } from '#/api/systemData/dictionary';
import { $t } from '#/locales';
import { useBaseStore } from '#/store';

import Form from './Form.vue';

defineOptions({ name: 'DynamicDictionary' });

const { createMessage } = useMessage();
const baseStore = useBaseStore();
const route = useRoute();
const [registerForm, { openModal: openFormModal }] = useModal();

const columns: BasicColumn[] = [
  { title: '名称', dataIndex: 'fullName', minWidth: 200 },
  { title: '编码', dataIndex: 'enCode', minWidth: 200 },
  { title: '排序', dataIndex: 'sortCode', width: 70, align: 'center' },
  { title: '状态', dataIndex: 'enabledMark', width: 70, align: 'center', slots: { default: 'enabledMark' } },
];
const searchInfo = reactive({
  typeId: '',
  isTree: 0,
});
const tableSetting = reactive({
  expand: false,
});
const [registerTable, { reload }] = useVxeTable({
  api: getDictionaryDataList,
  columns,
  immediate: false,
  pagination: false,
  isTreeTable: true,
  useSearchForm: true,
  formConfig: {
    schemas: [
      {
        field: 'keyword',
        label: $t('common.keyword'),
        component: 'Input',
        componentProps: { placeholder: $t('common.enterKeyword'), submitOnPressEnter: true },
        colProps: { span: 6 },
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
  openFormModal(true, {
    id,
    ...searchInfo,
  });
}
function handleDelete(id) {
  delDictionaryData(id).then((res) => {
    createMessage.success(res.msg);
    baseStore.setDictionaryList();
    reload();
  });
}
onMounted(() => {
  const { meta } = route;
  searchInfo.typeId = meta.relationId as string;
  searchInfo.isTree = (meta.isTree as number) || 0;
  tableSetting.expand = !!searchInfo.isTree;
  searchInfo.typeId && reload();
  reload();
});
</script>
<template>
  <div class="jnpf-content-wrapper">
    <div class="jnpf-content-wrapper-center">
      <div class="jnpf-content-wrapper-content">
        <BasicVxeTable @register="registerTable" :search-info="searchInfo" :table-setting="tableSetting">
          <template #tableTitle>
            <a-button type="primary" pre-icon="icon-ym icon-ym-btn-add" @click="addOrUpdateHandle()">{{ $t('common.addText') }}</a-button>
          </template>
          <template #enabledMark="{ record }">
            <a-tag :color="record.enabledMark == 1 ? 'success' : 'error'">{{ record.enabledMark == 1 ? '启用' : '禁用' }}</a-tag>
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
