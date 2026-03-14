<script lang="ts" setup>
import type { ActionItem, BasicColumn } from '@jnpf/ui/vxeTable';

import { onMounted, ref } from 'vue';

import { useMessage } from '@jnpf/hooks';
import { useModal } from '@jnpf/ui/modal';
import { BasicVxeTable, TableAction, useVxeTable } from '@jnpf/ui/vxeTable';

import { copy, delConfig, getConfigList } from '#/api/msgCenter/accountConfig';
import { $t } from '#/locales';
import { useBaseStore } from '#/store';

import Form from './Form.vue';

defineOptions({ name: 'IntegrationCenterWebhook' });

const baseStore = useBaseStore();
const { createMessage } = useMessage();
const categoryList = ref<any[]>([]);
const columns: BasicColumn[] = [
  { title: '名称', dataIndex: 'fullName', minWidth: 200 },
  { title: '编码', dataIndex: 'enCode', width: 150 },
  { title: '类型', dataIndex: 'webhookType', width: 120 },
  { title: '创建人', dataIndex: 'creatorUser', width: 120 },
  { title: '创建时间', dataIndex: 'creatorTime', width: 150, format: 'date|YYYY-MM-DD HH:mm:ss' },
  { title: '最后修改时间', dataIndex: 'lastModifyTime', width: 150, format: 'date|YYYY-MM-DD HH:mm:ss' },
  { title: '排序', dataIndex: 'sortCode', width: 70, align: 'center' },
  { title: '状态', dataIndex: 'enabledMark', width: 70, align: 'center', slots: { default: 'enabledMark' } },
];
const [registerForm, { openModal: openFormModal }] = useModal();
const [registerTable, { reload, getForm }] = useVxeTable({
  api: getConfigList,
  searchInfo: { type: 6 },
  columns,
  useSearchForm: true,
  formConfig: {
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
      {
        field: 'webhookType',
        label: '类型',
        component: 'Select',
        componentProps: {
          placeholder: '请选择',
        },
      },
      {
        field: 'enabledMark',
        label: '状态',
        component: 'Select',
        componentProps: {
          placeholder: '请选择',
          options: [
            { fullName: '启用', id: 1 },
            { fullName: '禁用', id: 0 },
          ],
        },
      },
    ],
  },
  actionColumn: {
    width: 150,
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
function getDropDownActions(record): ActionItem[] {
  return [
    {
      label: $t('common.copyText'),
      modelConfirm: {
        content: '您确定要复制该模板, 是否继续?',
        onOk: handleCopy.bind(null, record.id),
      },
    },
  ];
}
function addOrUpdateHandle(id = '') {
  openFormModal(true, { id, categoryList: categoryList.value });
}
function handleCopy(id) {
  copy(id).then((res) => {
    createMessage.success(res.msg);
    reload();
  });
}
function handleDelete(id) {
  delConfig(id).then((res) => {
    createMessage.success(res.msg);
    reload();
  });
}
async function initData() {
  const webhookList = (await baseStore.getDictionaryData('msgWebHookSendType')) as any[];
  webhookList.map((o) => (o.id = o.enCode));
  categoryList.value = webhookList;
  getForm().updateSchema({ field: 'webhookType', componentProps: { options: categoryList.value } });
}

onMounted(() => initData());
</script>
<template>
  <div class="jnpf-content-wrapper">
    <div class="jnpf-content-wrapper-center">
      <div class="jnpf-content-wrapper-content">
        <BasicVxeTable @register="registerTable">
          <template #tableTitle>
            <a-button type="primary" pre-icon="icon-ym icon-ym-btn-add" @click="addOrUpdateHandle()">{{ $t('common.addText') }}</a-button>
          </template>
          <template #enabledMark="{ record }">
            <a-tag :color="record.enabledMark == 1 ? 'success' : 'error'">{{ record.enabledMark == 1 ? '启用' : '禁用' }}</a-tag>
          </template>
          <template #action="{ record }">
            <TableAction :actions="getTableActions(record)" :drop-down-actions="getDropDownActions(record)" />
          </template>
        </BasicVxeTable>
      </div>
    </div>
    <Form @register="registerForm" @reload="reload" />
  </div>
</template>
