<script lang="ts" setup>
import type { ActionItem, BasicColumn } from '@jnpf/ui/vxeTable';

import { useMessage } from '@jnpf/hooks';
import { usePopup } from '@jnpf/ui/popup';
import { BasicVxeTable, TableAction, useVxeTable } from '@jnpf/ui/vxeTable';
import { toFileSize } from '@jnpf/utils';

import dayjs from 'dayjs';

import { delAllCache, delCache, getCacheList } from '#/api/system/cache';
import { $t } from '#/locales';

import Form from './Form.vue';

defineOptions({ name: 'SysServiceCache' });

const { createMessage, createConfirm } = useMessage();
const columns: BasicColumn[] = [
  { title: '名称', dataIndex: 'name', sortable: true, slots: { default: 'name' } },
  { title: '过期时间', dataIndex: 'overdueTime', sortable: true, width: 150, format: 'date|YYYY-MM-DD HH:mm:ss' },
  { title: '大小', dataIndex: 'cacheSize', width: 90, format: toFileSize as any },
];
const [registerForm, { openPopup: openFormPopup }] = usePopup();
const [registerTable, { reload }] = useVxeTable({
  api: getCacheList,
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
        field: 'overdueTime',
        label: '过期时间',
        component: 'DateRange',
        componentProps: {
          format: 'YYYY-MM-DD HH:mm:ss',
          showTime: { defaultValue: [dayjs('00:00:00', 'HH:mm:ss'), dayjs('23:59:59', 'HH:mm:ss')] },
          placeholder: ['开始时间', '结束时间'],
        },
      },
    ],
    fieldMapToTime: [['overdueTime', ['overdueStartTime', 'overdueEndTime']]],
  },
  actionColumn: {
    width: 60,
    title: '操作',
    dataIndex: 'action',
  },
});

function getTableActions(record): ActionItem[] {
  return [
    {
      label: $t('common.delText'),
      color: 'error',
      modelConfirm: {
        onOk: handleDelete.bind(null, record.name),
      },
    },
  ];
}
function handleDelete(id) {
  delCache(id).then((res) => {
    createMessage.success(res.msg);
    reload();
  });
}
function handleDelAllCache() {
  createConfirm({
    iconType: 'warning',
    title: $t('common.tipTitle'),
    content: '您确定要清空所有缓存数据吗, 是否继续?',
    onOk: () => {
      delAllCache().then((res) => {
        createMessage.success(res.msg);
        reload();
      });
    },
  });
}
function handleView(id) {
  openFormPopup(true, { id });
}
</script>
<template>
  <div class="jnpf-content-wrapper">
    <div class="jnpf-content-wrapper-center">
      <div class="jnpf-content-wrapper-content">
        <BasicVxeTable @register="registerTable">
          <template #tableTitle>
            <a-button type="error" pre-icon="icon-ym icon-ym-btn-clearn" @click="handleDelAllCache()">清空所有</a-button>
          </template>
          <template #name="{ record }">
            <a :title="record.name" @click="handleView(record.name)">{{ record.name }}</a>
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
