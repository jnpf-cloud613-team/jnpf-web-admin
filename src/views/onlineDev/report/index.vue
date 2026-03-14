<script lang="ts" setup>
import type { ActionItem, BasicColumn } from '@jnpf/ui/vxeTable';

import { onMounted, ref } from 'vue';

import { useMessage } from '@jnpf/hooks';
import { useModal } from '@jnpf/ui/modal';
import { BasicVxeTable, TableAction, useVxeTable } from '@jnpf/ui/vxeTable';
import { downloadByUrlReport } from '@jnpf/utils';

import { copy, delReport, exportData, getReportList } from '#/api/onlineDev/report';
import { Report, ReportPreview } from '#/components/Report';
import { $t } from '#/locales';
import { useBaseStore } from '#/store';

import CreateMenuModal from './CreateMenuModal.vue';
import Form from './Form.vue';

defineOptions({ name: 'OnlineDevReport' });

const baseStore = useBaseStore();
const { createMessage } = useMessage();
const categoryList = ref<any[]>([]);
const columns: BasicColumn[] = [
  { title: '名称', dataIndex: 'fullName', minWidth: 200 },
  { title: '编码', dataIndex: 'enCode', width: 200 },
  { title: '分类', dataIndex: 'category', width: 150 },
  { title: '创建人', dataIndex: 'creatorUser', width: 120 },
  { title: '创建时间', dataIndex: 'creatorTime', width: 150, format: 'date|YYYY-MM-DD HH:mm:ss' },
  { title: '最后修改时间', dataIndex: 'lastModifyTime', width: 150, format: 'date|YYYY-MM-DD HH:mm:ss' },
  { title: '排序', dataIndex: 'sortCode', width: 70, align: 'center' },
  { title: '状态', dataIndex: 'state', width: 80, align: 'center', slots: { default: 'state' } },
];
const [registerTable, { reload, getForm }] = useVxeTable({
  api: getReportList,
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
        field: 'category',
        label: '分类',
        component: 'Select',
        componentProps: {
          placeholder: '请选择',
        },
      },
      {
        field: 'state',
        label: '状态',
        component: 'Select',
        componentProps: {
          placeholder: '请选择',
          options: [
            { fullName: '未发布', id: 0 },
            { fullName: '已发布', id: 1 },
          ],
        },
      },
    ],
  },
  actionColumn: {
    width: 220,
    title: '操作',
    dataIndex: 'action',
  },
});
const [registerForm, { openModal: openFormModal }] = useModal();
const [registerDesign, { openModal: openDesign }] = useModal();
const [registerPreview, { openModal: openPreviewModal }] = useModal();
const [registerCreateMenu, { openModal: openCreateMenuModal }] = useModal();
function getTableActions(record): ActionItem[] {
  return [
    {
      label: $t('common.editText'),
      onClick: addOrUpdateHandle.bind(null, record.id),
    },
    {
      label: '设计',
      color: 'error',
      onClick: handleDesign.bind(null, record),
    },
    {
      label: '生成菜单',
      disabled: !record.state,
      onClick: handleCreateMenu.bind(null, record),
    },
  ];
}
function getDropDownActions(record): ActionItem[] {
  return [
    {
      label: $t('common.previewText'),
      ifShow: !!record.state,
      onClick: handlePreview.bind(null, record.id),
    },
    {
      label: $t('common.copyText'),
      ifShow: !!record.state,
      modelConfirm: {
        content: '您确定要复制该模板, 是否继续?',
        onOk: handleCopy.bind(null, record.id),
      },
    },
    {
      label: $t('common.exportText'),
      ifShow: !!record.state,
      modelConfirm: {
        content: '您确定要导出该模板, 是否继续?',
        onOk: handleExport.bind(null, record.id),
      },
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
  openFormModal(true, { id, categoryList: categoryList.value });
}
function handleExport(id) {
  exportData(id).then((res) => {
    downloadByUrlReport({ url: res.data.url });
  });
}
function handleCopy(id) {
  copy(id).then((res) => {
    createMessage.success(res.msg);
    reload();
  });
}
function handleDelete(id) {
  delReport(id).then((res) => {
    createMessage.success(res.msg);
    reload();
  });
}
function handleDesign(record) {
  openDesign(true, record);
}
function handlePreview(id) {
  openPreviewModal(true, { id });
}
async function getOptions() {
  categoryList.value = (await baseStore.getDictionaryData('businessType')) as any[];
  getForm().updateSchema({ field: 'category', componentProps: { options: categoryList.value } });
}

function handleCreateMenu(data) {
  openCreateMenuModal(true, data);
}

onMounted(() => {
  getOptions();
});
</script>
<template>
  <div class="jnpf-content-wrapper">
    <div class="jnpf-content-wrapper-center">
      <div class="jnpf-content-wrapper-content">
        <BasicVxeTable @register="registerTable">
          <template #tableTitle>
            <a-button type="primary" pre-icon="icon-ym icon-ym-btn-add" @click="addOrUpdateHandle()">{{ $t('common.addText') }}</a-button>
            <jnpf-upload-btn url="/api/Report/Actions/Import" accept=".rp" @on-success="reload" type="report" />
          </template>
          <template #state="{ record }">
            <a-tag :color="record.enabledMark == 1 ? 'success' : ''">{{ record.enabledMark == 1 ? '已发布' : '未发布' }}</a-tag>
          </template>
          <template #action="{ record }">
            <TableAction :actions="getTableActions(record)" :drop-down-actions="getDropDownActions(record)" />
          </template>
        </BasicVxeTable>
      </div>
    </div>
    <Form @register="registerForm" @reload="reload" @design="handleDesign" />
    <Report @register="registerDesign" @reload="reload" />
    <ReportPreview @register="registerPreview" />
    <CreateMenuModal @register="registerCreateMenu" />
  </div>
</template>
