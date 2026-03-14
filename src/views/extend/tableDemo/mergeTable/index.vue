<script lang="ts" setup>
import type { ActionItem, BasicColumn } from '@jnpf/ui/vxeTable';

import { onMounted, reactive } from 'vue';

import { useMessage } from '@jnpf/hooks';
import { useModal } from '@jnpf/ui/modal';
import { BasicVxeTable, TableAction, useVxeTable } from '@jnpf/ui/vxeTable';

import { delTable, getTableList } from '#/api/extend/table';
import { $t } from '#/locales';
import { useBaseStore } from '#/store';

import Form from '../commonForm/index.vue';

defineOptions({ name: 'ExtendTableDemoMergeTable' });

interface State {
  industryTypeList: any[];
  list: any[];
}

const state = reactive<State>({
  industryTypeList: [],
  list: [],
});
const baseStore = useBaseStore();
const { createMessage } = useMessage();
const columns: BasicColumn[] = [
  { title: '项目名称', dataIndex: 'projectName', width: 200 },
  { title: '项目编码', dataIndex: 'projectCode', width: 160 },
  {
    title: '项目类型',
    dataIndex: 'projectType',
    width: 120,
    customRender: ({ record }) => {
      const item = state.industryTypeList.find((o) => o.id == record.projectType);
      return item && item.fullName ? item.fullName : '';
    },
  },
  { title: '项目阶段', dataIndex: 'projectPhase', width: 120 },
  { title: '客户名称', dataIndex: 'customerName', width: 200 },
  { title: '负责人', dataIndex: 'principal', width: 80 },
  { title: '立项人', dataIndex: 'jackStands', width: 80 },
  { title: '交互时间', dataIndex: 'interactionDate', width: 100, format: 'date|YYYY-MM-DD' },
  { title: '费用金额', dataIndex: 'costAmount', width: 100 },
  { title: '已用金额', dataIndex: 'tunesAmount', width: 100 },
  { title: '预计收入', dataIndex: 'projectedIncome', width: 100 },
  { title: '登记人', dataIndex: 'registrant', width: 80 },
  { title: '登记时间', dataIndex: 'registerDate', width: 150, format: 'date|YYYY-MM-DD HH:mm' },
  { title: '备注', dataIndex: 'description', width: 100 },
];
const [registerForm, { openModal: openFormModal }] = useModal();
const [registerTable, { reload }] = useVxeTable({
  api: getTableList,
  columns,
  useSearchForm: true,
  border: true,
  spanMethod: ({ row, column, rowIndex, columnIndex }) => {
    if (columnIndex === 4 || columnIndex === 6) {
      const cellValue = row[column.field];
      const prevRow = state.list[rowIndex - 1];
      let nextRow = state.list[rowIndex + 1];
      if (prevRow && prevRow[column.field] === cellValue) {
        return { rowspan: 0, colspan: 0 };
      } else {
        let countRowspan = 1;
        while (nextRow && nextRow[column.field] === cellValue) {
          nextRow = state.list[++countRowspan + rowIndex];
        }
        if (countRowspan > 1) {
          return { rowspan: countRowspan, colspan: 1 };
        }
      }
    }
  },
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
    ],
  },
  actionColumn: {
    width: 100,
    title: '操作',
    dataIndex: 'action',
  },
  afterFetch: (data) => {
    state.list = data;
    return data;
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
  openFormModal(true, { id, industryTypeList: state.industryTypeList });
}
function handleDelete(id) {
  delTable(id).then((res) => {
    createMessage.success(res.msg);
    reload();
  });
}
async function init() {
  state.industryTypeList = (await baseStore.getDictionaryData('IndustryType')) as any[];
}

onMounted(() => init());
</script>
<template>
  <div class="jnpf-content-wrapper">
    <div class="jnpf-content-wrapper-center">
      <div class="jnpf-content-wrapper-content">
        <BasicVxeTable @register="registerTable">
          <template #tableTitle>
            <a-button pre-icon="icon-ym icon-ym-btn-add" type="primary" @click="addOrUpdateHandle()">新建</a-button>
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
