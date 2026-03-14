<script lang="ts" setup>
import type { ActionItem, BasicColumn } from '@jnpf/ui/vxeTable';

import { useMessage } from '@jnpf/hooks';
import { BasicVxeTable, TableAction, useVxeTable } from '@jnpf/ui/vxeTable';

import { batchDelOnlineUser, deleteOnlineUser, getOnlineUser } from '#/api/permission/onlineUser';
import { $t } from '#/locales';

defineOptions({ name: 'MonitorUserOnline' });

const { createMessage, createConfirm } = useMessage();
const columns: BasicColumn[] = [
  { title: '用户', dataIndex: 'userName', minWidth: 120 },
  { title: '所属组织', dataIndex: 'organize', width: 120 },
  { title: 'IP地址', dataIndex: 'loginIPAddress', width: 120 },
  { title: '登录地点', dataIndex: 'loginAddress', width: 120 },
  { title: '浏览器', dataIndex: 'loginBrowser', width: 120 },
  { title: '操作系统', dataIndex: 'loginSystem', width: 120 },
  { title: '登录时间', dataIndex: 'loginTime', width: 150, format: 'date|YYYY-MM-DD HH:mm:ss' },
];
const [registerTable, { reload, getSelectRowKeys }] = useVxeTable({
  api: getOnlineUser,
  columns,
  rowKey: 'userId',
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
    ],
  },
  actionColumn: {
    width: 80,
    title: '操作',
    dataIndex: 'action',
  },
  rowSelection: { type: 'checkbox' },
  clickToRowSelect: false,
});

function getTableActions(record): ActionItem[] {
  return [
    {
      label: '强制下线',
      color: 'error',
      modelConfirm: {
        content: '确定要强制下线该用户吗, 是否继续?',
        onOk: handleDelete.bind(null, record.userId),
      },
    },
  ];
}
function batchDelete() {
  if (!getSelectRowKeys().length) return createMessage.error($t('common.selectDataTip'));
  createConfirm({
    iconType: 'warning',
    title: $t('common.tipTitle'),
    content: '您确定要强制下线这些用户吗, 是否继续?',
    onOk: () => {
      batchDelOnlineUser(getSelectRowKeys()).then((res) => {
        createMessage.success(res.msg);
        reload();
      });
    },
  });
}
function handleDelete(id) {
  deleteOnlineUser(id).then((res) => {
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
            <a-button type="error" pre-icon="icon-ym icon-ym-delete" @click="batchDelete">强制下线</a-button>
          </template>
          <template #action="{ record }">
            <TableAction :actions="getTableActions(record)" />
          </template>
        </BasicVxeTable>
      </div>
    </div>
  </div>
</template>
