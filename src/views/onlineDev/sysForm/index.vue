<script lang="ts" setup>
import type { ActionItem, BasicColumn } from '@jnpf/ui/vxeTable';

import { onMounted, reactive, ref } from 'vue';

import { useMessage } from '@jnpf/hooks';
import { useModal } from '@jnpf/ui/modal';
import { usePopup } from '@jnpf/ui/popup';
import { BasicVxeTable, TableAction, useVxeTable } from '@jnpf/ui/vxeTable';
import { downloadByUrl } from '@jnpf/utils';

import { copy, delVisualDev, exportData, getVisualDevList, release } from '#/api/onlineDev/visualDev';
import { PreviewModal } from '#/components/CommonModal';
import { $t } from '#/locales';
import { useBaseStore } from '#/store';

import CreateMenuModal from '../formDesign/components/CreateMenuModal.vue';
import Form from './Form.vue';
import Preview from './Preview.vue';

defineOptions({ name: 'OnlineDevSysForm' });

const { createMessage } = useMessage();
const baseStore = useBaseStore();
const [registerForm, { openModal: openFormModal }] = useModal();
const [registerCreateMenuModal, { openModal: openCreateMenuModal }] = useModal();
const [registerPreview, { openModal: openPreviewModal }] = useModal();
const [registerPreviewPopup, { openPopup: openPreviewPopup }] = usePopup();
const currRow = ref<any>({});

const columns: BasicColumn[] = [
  { title: '表单名称', dataIndex: 'fullName', minWidth: 200 },
  { title: '表单编码', dataIndex: 'enCode', width: 200 },
  { title: '分类', dataIndex: 'category', width: 150 },
  { title: '类型', dataIndex: 'enableFlow', width: 100, align: 'center', customRender: ({ record }) => (record.enableFlow ? '流程表单' : '普通表单') },
  { title: '创建人', dataIndex: 'creatorUser', width: 120 },
  { title: '创建时间', dataIndex: 'creatorTime', width: 150, format: 'date|YYYY-MM-DD HH:mm:ss' },
  { title: '最后修改时间', dataIndex: 'lastModifyTime', width: 150, format: 'date|YYYY-MM-DD HH:mm:ss' },
  { title: '排序', dataIndex: 'sortCode', width: 70, align: 'center' },
  { title: '状态', dataIndex: 'isRelease', width: 80, align: 'center', slots: { default: 'isRelease' } },
];
const categoryList = ref<any[]>([]);
const searchInfo = reactive({
  type: 2,
});
const [registerTable, { reload, getForm }] = useVxeTable({
  api: getVisualDevList,
  columns,
  searchInfo,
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
          showSearch: true,
        },
      },
      {
        field: 'isRelease',
        label: '状态',
        component: 'Select',
        componentProps: {
          placeholder: '请选择',
          options: [
            { fullName: '未发布', id: 0 },
            { fullName: '已发布', id: 1 },
            { fullName: '已修改', id: 2 },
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
      label: '发布',
      color: 'error',
      modelConfirm: {
        title: '发布确认',
        content: '发布表单会覆盖当前线上版本, 是否继续?',
        onOk: handleRelease.bind(null, record.id),
      },
    },
  ];
}
function getDropDownActions(record): ActionItem[] {
  return [
    {
      label: '预览表单',
      ifShow: !!record.enableFlow,
      onClick: handlePreview.bind(null, record),
    },
    {
      label: '生成菜单',
      ifShow: !!record.isRelease,
      onClick: handleCreateMenu.bind(null, record.id),
    },
    {
      label: '复制表单',
      modelConfirm: {
        content: '您确定要复制该表单, 是否继续?',
        onOk: handleCopy.bind(null, record.id),
      },
    },
    {
      label: '导出表单',
      modelConfirm: {
        content: '您确定要导出该表单, 是否继续?',
        onOk: handleExport.bind(null, record.id),
      },
    },
    {
      label: '删除表单',
      modelConfirm: {
        onOk: handleDelete.bind(null, record.id),
      },
    },
  ];
}
function addOrUpdateHandle(id = '') {
  openFormModal(true, { id, ...searchInfo, categoryList });
}
function handleDelete(id) {
  delVisualDev(id).then((res) => {
    createMessage.success(res.msg);
    reload();
  });
}
function handleRelease(id) {
  release(id).then((res) => {
    createMessage.success(res.msg);
    reload();
  });
}
// 生成菜单
function handleCreateMenu(id) {
  openCreateMenuModal(true, { id });
}
function handlePreview(record) {
  currRow.value = record;
  openPreviewModal(true, { type: 'flow', id: record.id, isRelease: record.isRelease });
}
function previewPc(query) {
  const data = {
    fullName: currRow.value.fullName,
    enCode: currRow.value.enCode,
    modelId: currRow.value.id,
    previewType: query.previewType,
  };
  openPreviewPopup(true, data);
}
function handleCopy(id) {
  copy(id).then((res) => {
    createMessage.success(res.msg);
    reload();
  });
}
function handleExport(id) {
  exportData(id).then((res) => {
    downloadByUrl({ url: res.data.url });
  });
}
async function getOptions() {
  const res = await baseStore.getDictionaryData('businessType');
  categoryList.value = res as any[];
  getForm().updateSchema({ field: 'category', componentProps: { options: res } });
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
          <template #headerTop>
            <div class="px-[10px] pt-[10px]">
              <a-alert message="表单回传用于代码生成或自主编码的表单导入到系统！" type="warning" show-icon />
            </div>
          </template>
          <template #tableTitle>
            <a-button type="primary" pre-icon="icon-ym icon-ym-btn-add" @click="addOrUpdateHandle()">{{ $t('common.addText') }}</a-button>
            <jnpf-upload-btn url="/api/visualdev/OnlineDev/Actions/Import" accept=".vdd" @on-success="reload" />
          </template>
          <template #isRelease="{ record }">
            <a-tag :color="record.isRelease == 1 ? 'success' : record.isRelease == 2 ? 'warning' : ''">
              {{ record.isRelease == 1 ? '已发布' : record.isRelease == 2 ? '已修改' : '未发布' }}
            </a-tag>
          </template>
          <template #action="{ record }">
            <TableAction :actions="getTableActions(record)" :drop-down-actions="getDropDownActions(record)" />
          </template>
        </BasicVxeTable>
      </div>
    </div>
    <Form @register="registerForm" @reload="reload" />
    <CreateMenuModal @register="registerCreateMenuModal" @reload="reload" />
    <PreviewModal @register="registerPreview" @preview-pc="previewPc" />
    <Preview @register="registerPreviewPopup" />
  </div>
</template>
