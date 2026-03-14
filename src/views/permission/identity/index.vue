<script lang="ts" setup>
import type { TreeActionItem, TreeActionType } from '@jnpf/ui';
import type { BasicColumn } from '@jnpf/ui/vxeTable';

import { computed, h, nextTick, onMounted, reactive, ref, toRefs, unref } from 'vue';

import { useMessage } from '@jnpf/hooks';
import { BasicLeftTree } from '@jnpf/ui';
import { BasicForm, useForm } from '@jnpf/ui/form';
import { useModal } from '@jnpf/ui/modal';
import { BasicVxeTable, useVxeTable } from '@jnpf/ui/vxeTable';

import { DeleteOutlined, FormOutlined } from '@ant-design/icons-vue';
import { Tag } from 'ant-design-vue';

import { addIdentityRelation, delIdentity, getIdentityList, getIdentityRelation, removeIdentityRelation } from '#/api/permission/identity';
import { $t } from '#/locales';

import Form from './Form.vue';

defineOptions({ name: 'PermissionIdentity' });

interface State {
  treeData: any[];
  treeLoading: boolean;
  activeKey: string;
  treeSearchInfo: any;
  searchInfo: any;
  keyword: string;
}

const state = reactive<State>({
  treeData: [],
  treeLoading: false,
  activeKey: 'role',
  treeSearchInfo: {
    id: '',
  },
  searchInfo: {},
  keyword: '',
});
const { activeKey } = toRefs(state);
const { createMessage, createConfirm } = useMessage();
const leftTreeRef = ref<Nullable<TreeActionType>>(null);
const actionList: TreeActionItem[] = [
  {
    render: (node) => {
      return (
        !node.isSystem &&
        h(FormOutlined, {
          class: 'ml-[4px]',
          title: '编辑',
          onClick: (e) => {
            e.stopPropagation();
            addOrUpdateHandle(node.id);
          },
        })
      );
    },
  },
  {
    render: (node) => {
      return (
        !node.isSystem &&
        h(DeleteOutlined, {
          class: 'ml-[4px]',
          title: '删除',
          onClick: (e) => {
            e.stopPropagation();
            handleDel(node.id);
          },
        })
      );
    },
  },
];
const extraInfo: TreeActionItem = {
  render: (node) => {
    return (
      node.isSystem &&
      h(
        Tag,
        {
          class: 'mr-0',
          color: 'processing',
        },
        () => '系统',
      )
    );
  },
};
const [registerForm, { openModal: openFormModal }] = useModal();
const [registerSearchForm, { submit: searchFormSubmit }] = useForm({
  baseColProps: { span: 6 },
  showActionButtonGroup: true,
  showAdvancedButton: true,
  compact: true,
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
});
const roleColumns: BasicColumn[] = [
  { title: '角色编码', dataIndex: 'enCode', width: 200 },
  { title: '角色名称', dataIndex: 'fullName', minWidth: 200 },
  { title: '角色说明', dataIndex: 'description', minWidth: 200 },
];
const positionColumns: BasicColumn[] = [
  { title: '岗位编码', dataIndex: 'enCode', width: 200 },
  { title: '岗位名称', dataIndex: 'fullName', minWidth: 200 },
  { title: '岗位说明', dataIndex: 'description', minWidth: 200 },
];
const [registerTable, { reload, getSelectRowKeys, clearSelectedRowKeys }] = useVxeTable({
  api: getIdentityRelation,
  immediate: false,
  rowSelection: { type: 'checkbox' },
  clickToRowSelect: false,
  checkboxConfig: { checkMethod: ({ row }) => !row.disable },
});

const getTableBindValue = computed(() => {
  return {
    columns: state.activeKey == 'role' ? roleColumns : positionColumns,
    searchInfo: { ...state.searchInfo, type: state.activeKey },
  };
});
const getTreeBindValue = computed(() => ({
  showToolbar: false,
  isCustomSearch: true,
  treeData: state.treeData,
  loading: state.treeLoading,
  actionList,
  extraInfo,
  onSelect: handleTreeSelect,
  onSearch: handleTreeSearch,
}));

function initTreeData(isReload = true) {
  state.treeLoading = true;
  getIdentityList({ keyword: state.keyword })
    .then((res) => {
      state.treeData = res.data.list || [];
      state.treeLoading = false;
      if (isReload) {
        state.treeSearchInfo.id = state.treeData[0]?.id;
        unref(leftTreeRef)?.setSelectedKeys([state.treeData[0]?.id]);
        setTimeout(() => {
          handleReset();
        }, 100);
      }
    })
    .catch(() => {
      state.treeLoading = false;
    });
}
function handleTreeSelect(id) {
  if (id == state.treeSearchInfo.id) return;
  state.treeSearchInfo.id = id;
  handleReset();
}
function addOrUpdateHandle(id = '') {
  openFormModal(true, { id });
}
function handleDel(id) {
  createConfirm({
    iconType: 'warning',
    title: $t('common.tipTitle'),
    content: $t('common.delTip'),
    onOk: () => {
      delIdentity(id).then((res) => {
        createMessage.success(res.msg);
        initTreeData();
      });
    },
  });
}
function handleSubmit(data) {
  const obj = {};
  for (const [key, value] of Object.entries(data)) {
    if (value || value == 0) {
      if (Array.isArray(value)) {
        if (value.length) obj[key] = value;
      } else {
        obj[key] = value;
      }
    }
  }
  state.searchInfo = { ...state.treeSearchInfo, ...obj };
  nextTick(() => reload({ page: 1 }));
}
function handleReset() {
  clearSelectedRowKeys();
  state.searchInfo = state.treeSearchInfo;
  searchFormSubmit();
}
function handleAddIdentityRelation(ids) {
  addIdentityRelation(state.treeSearchInfo.id, { ids, type: state.activeKey }).then((res) => {
    createMessage.success(res.msg);
    reload();
  });
}
function handleBatchRemove() {
  const ids = getSelectRowKeys();
  if (!ids.length) return createMessage.error($t('common.selectDataTip'));
  createConfirm({
    iconType: 'warning',
    title: $t('common.tipTitle'),
    content: '此操作将从当前身份中移除选中的角色，是否继续？',
    onOk: () => {
      removeIdentityRelation(state.treeSearchInfo.id, { ids, type: state.activeKey }).then((res) => {
        createMessage.success(res.msg);
        clearSelectedRowKeys();
        reload();
      });
    },
  });
}
function handleTreeSearch(value) {
  state.keyword = value;
  initTreeData(false);
}

onMounted(() => {
  initTreeData();
});
</script>
<template>
  <div class="relative flex h-full flex-col">
    <a-alert show-icon type="warning" class="mb-[10px]">
      <template #message>
        组织、权限模块的详细说明介绍，请查阅使用帮助，<a class="link-text" target="_blank" href="https://usermanuals.jnpfsoft.com/go_organizational_design">
          点击查看
        </a>
      </template>
    </a-alert>
    <div class="jnpf-content-wrapper">
      <div class="jnpf-content-wrapper-left !w-[260px]">
        <BasicLeftTree title="身份" ref="leftTreeRef" v-bind="getTreeBindValue">
          <template #headerToolbar>
            <i class="icon-ym icon-ym-btn-add cursor-pointer" @click="addOrUpdateHandle()"></i>
          </template>
        </BasicLeftTree>
      </div>
      <div class="jnpf-content-wrapper-center">
        <div class="jnpf-content-wrapper-search-box">
          <BasicForm class="search-form" @register="registerSearchForm" @submit="handleSubmit" @reset="handleReset" />
        </div>
        <div class="jnpf-content-wrapper-content flex flex-col bg-white">
          <a-tabs v-model:active-key="activeKey" class="jnpf-content-wrapper-tabs" @change="handleReset">
            <a-tab-pane key="role" tab="角色列表" />
            <a-tab-pane key="position" tab="岗位列表" />
          </a-tabs>
          <BasicVxeTable @register="registerTable" v-bind="getTableBindValue">
            <template #tableTitle>
              <jnpf-role-select
                required
                button-type="button"
                button-show-type="primary"
                :show-selected-list="false"
                modal-title="添加用户角色"
                multiple
                has-sys
                @change="handleAddIdentityRelation"
                v-if="activeKey == 'role'" />
              <jnpf-pos-select
                required
                button-type="button"
                button-show-type="primary"
                :show-selected-list="false"
                modal-title="添加岗位"
                multiple
                @change="handleAddIdentityRelation"
                v-else />
              <a-button type="link" @click="handleBatchRemove"><i class="icon-ym icon-ym-add-cancel"></i>移除</a-button>
            </template>
          </BasicVxeTable>
        </div>
      </div>
    </div>
    <Form @register="registerForm" @reload="initTreeData" />
  </div>
</template>
