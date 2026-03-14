<script lang="ts" setup>
import type { ScrollActionType, TreeActionType } from '@jnpf/ui';

import { computed, h, nextTick, reactive, ref, toRefs, unref, watch } from 'vue';

import { useMessage } from '@jnpf/hooks';
import { BasicTree, ScrollContainer } from '@jnpf/ui';
import { BasicModal, useModalInner } from '@jnpf/ui/modal';

import { useDebounceFn } from '@vueuse/core';
import { Checkbox, Input, TabPane, Tabs, Tag } from 'ant-design-vue';

import { getPermissionMember, savePermissionMember } from '#/api/permission/authGroup';
import { getOrganizeSelector } from '#/api/permission/organize';
import { getPositionSelector, getPositionSelectorTree } from '#/api/permission/position';
import { getSelectedList } from '#/api/permission/user';
import { $t } from '#/locales';
import { useOrganizeStore } from '#/store';

interface State {
  activeKey: string;
  finish: boolean;
  innerValue: any[] | string | undefined;
  cacheList: any[];
  lastList: any[];
  lastLoading: boolean;
  listActiveKey: string;
  loading: boolean;
  options: any[];
  orgLoading: boolean;
  orgTreeData: any[];
  parentId: string;
  query: any;
  selectedData: any[];
  selectedIds: any[];
  treeData: any[];
  userQuery: any;
  id: string;
}

const emit = defineEmits(['register', 'reload']);
const { createMessage } = useMessage();

const [registerModal, { changeLoading, changeOkLoading, closeModal }] = useModalInner(init);
const organizeStore = useOrganizeStore();
const orgTreeRef = ref<Nullable<TreeActionType>>(null);
const posTreeRef = ref<Nullable<TreeActionType>>(null);
const infiniteBody = ref<Nullable<ScrollActionType>>(null);
const infiniteOrgBody = ref<Nullable<ScrollActionType>>(null);
const state = reactive<State>({
  activeKey: '',
  finish: false,
  innerValue: '',
  cacheList: [],
  lastList: [],
  lastLoading: false,
  loading: false,
  options: [],
  orgLoading: false,
  orgTreeData: [],
  parentId: '0',
  query: {
    currentPage: 1,
    hasPage: 0,
    keyword: '',
    pageSize: 20,
  },
  selectedData: [],
  selectedIds: [],
  treeData: [],
  userQuery: {},
  listActiveKey: '',
  id: '',
});
const { activeKey, lastList, lastLoading, query, selectedData, selectedIds, orgTreeData, orgLoading, listActiveKey } = toRefs(state);
const debounceHandleSearch = useDebounceFn(handleSearch, 300);
const treeExtraInfo: any = {
  render: (node) => {
    return h(Checkbox, {
      checked: selectedIds.value.includes(node.id),
    });
  },
};

const getOrgTreeBindValue = computed(() => {
  const key = Date.now();
  const data: any = {
    key,
    loadData: onLoadData,
    loading: state.orgLoading,
    onSelect: handleOrgSelect,
    treeData: state.orgTreeData,
  };
  if (state.activeKey == 'organize') data.extraInfo = treeExtraInfo;
  return data;
});
const getPosTreeBindValue = computed(() => {
  const key = Date.now() + 1000;
  const data: any = {
    defaultExpandAll: true,
    key,
    loading: state.loading,
    onSelect: handleSelect,
    treeData: state.treeData,
    extraInfo: treeExtraInfo,
  };
  return data;
});

watch(
  () => state.selectedData,
  (val) => {
    state.selectedIds = val.map((o) => o.id);
  },
  { deep: true },
);

function init(data) {
  changeLoading(true);
  state.id = data.id;
  state.activeKey = 'organize';
  state.selectedData = [];
  onTabChange();
  getPermissionMember(state.id).then((res) => {
    if (!res?.data?.list.length) return changeLoading(false);
    const ids = res?.data?.list.map((o) => o.id);
    getSelectedList(ids).then((res) => {
      state.selectedData = res?.data?.list || [];
      changeLoading(false);
    });
  });
}
function onTabChange() {
  state.query.hasPage = 0;
  state.query.keyword = '';
  initData();
}
function handleSearch(e) {
  const value = e.target.value;
  if (state.lastLoading) return;
  state.query.keyword = value || '';
  state.query.hasPage = state.query.keyword ? 1 : 0;
  if (state.query.hasPage && (state.activeKey === 'organize' || state.activeKey === 'position')) {
    state.parentId = '0';
    nextTick(() => {
      bindOrgScroll();
    });
  }
  initData();
}
function handleOrgSelect(keys) {
  if (keys.length === 0) return;
  const data = getOrgTree().getSelectedNode(keys[0]);
  state.activeKey == 'organize' ? handleNodeClick(data) : getPosTreeData(keys[0]);
}
// 获取岗位树
function getPosTreeData(id) {
  state.loading = true;
  getPositionSelectorTree({ organizeId: id.split('--org')[0] })
    .then((res) => {
      state.treeData = (res.data.list || []).map((o) => addPosSuffix(o));
      state.loading = false;
    })
    .catch(() => {
      state.loading = false;
    });
}
function addPosSuffix(treeNode) {
  treeNode.id = `${treeNode.id}--pos`;
  if (treeNode?.children?.length) {
    treeNode.children = treeNode.children.map((child) => addPosSuffix(child));
  }
  return treeNode;
}
function handleSelect(keys) {
  if (keys.length === 0) return;
  const data = getPosTree().getSelectedNode(keys[0]);
  handleNodeClick(data);
}
function handleNodeClick(data) {
  const index = state.selectedData.findIndex((o) => o.id === data.id);
  if (index !== -1) return state.selectedData.splice(index, 1);
  state.selectedData.push(data);
}
function removeAll() {
  state.selectedData = [];
}
function removeData(index: number) {
  state.selectedData.splice(index, 1);
}
function getOrgTree() {
  const tree = unref(orgTreeRef);
  if (!tree) {
    throw new Error('tree is null!');
  }
  return tree;
}
function getPosTree() {
  const tree = unref(posTreeRef);
  if (!tree) {
    throw new Error('tree is null!');
  }
  return tree;
}
function bindOrgScroll() {
  const bodyRef = infiniteOrgBody.value;
  const vBody = bodyRef?.getScrollWrap();
  vBody?.addEventListener('scroll', () => {
    if (vBody.scrollTop > 0 && vBody.scrollHeight - vBody.clientHeight - vBody.scrollTop <= 200 && !state.orgLoading && !state.finish) {
      state.query.currentPage += 1;
      getOrgAsyncList();
    }
  });
}
function onLoadData(node) {
  state.parentId = node.id.split('--org')[0];
  return new Promise((resolve: (value?: unknown) => void) => {
    getOrganizeSelector({ parentId: state.parentId }).then((res) => {
      const list = res.data.list.map((o) => ({ ...o, id: `${o.id}--org` }));
      getOrgTree().updateNodeByKey(node.eventKey, { isLeaf: list.length === 0, children: list });
      resolve();
    });
  });
}
function getOrgList() {
  state.orgLoading = true;
  getOrganizeSelector({ parentId: state.parentId })
    .then((res) => {
      state.orgTreeData = res.data.list.map((o) => ({ ...o, id: `${o.id}--org` }));
      if (state.orgTreeData.length > 0 && state.parentId == '0' && state.activeKey === 'position') {
        nextTick(() => {
          const keys = [state.orgTreeData[0].id];
          getOrgTree().setSelectedKeys(keys);
          handleOrgSelect(keys);
        });
      }
      state.orgLoading = false;
    })
    .catch(() => {
      state.orgLoading = false;
    });
}
// 组织/岗位分页列表
function getOrgAsyncList() {
  state.orgLoading = true;
  const method = state.activeKey === 'organize' ? getOrganizeSelector : getPositionSelector;
  method({ parentId: state.parentId, ...state.query })
    .then((res) => {
      const list = res.data.list;
      state.finish = list.length < state.query.pageSize;
      state.orgTreeData = [...state.orgTreeData, ...list];
      state.orgLoading = false;
    })
    .catch(() => {
      state.orgLoading = false;
    });
}
async function initData() {
  state.parentId = '0';
  state.query.currentPage = 1;
  state.finish = false;
  state.orgTreeData = [];
  state.treeData = [];
  state.lastList = [];
  state.listActiveKey = '';
  switch (state.activeKey) {
    case 'organize':
    case 'position': {
      if (state.query.keyword) return getOrgAsyncList();
      getOrgList();
      break;
    }
    case 'role': {
      const res = await organizeStore.getRoleList();
      state.cacheList = res.map((o) => ({ ...o, id: `${o.id}--role`, orgNameTree: o.orgNameTree || o.fullName }));
      state.lastList = state.cacheList.filter((o) => o.orgNameTree.includes(state.query.keyword));
      break;
    }
    default: {
      state.treeData = [];
    }
  }
}
function handleSubmit() {
  if (!state.selectedData.length) return createMessage.error('请选择授权对象');
  changeOkLoading(true);
  const ids = state.selectedData.map((o) => o.id);
  savePermissionMember({ id: state.id, ids })
    .then((res) => {
      createMessage.success(res.msg);
      changeOkLoading(false);
      closeModal();
      emit('reload');
    })
    .catch(() => {
      changeOkLoading(false);
    });
}
</script>
<template>
  <BasicModal v-bind="$attrs" @register="registerModal" title="授权" :width="800" @ok="handleSubmit" destroy-on-close class="common-select-modal">
    <template #insertFooter>
      <div class="float-left">
        <span class="mr-[10px]">{{ $t('component.jnpf.common.selected') }}({{ selectedData.length }})</span>
        <span class="remove-all-btn" @click="removeAll">{{ $t('component.jnpf.common.clearAll') }}</span>
      </div>
    </template>
    <div class="common-select-modal-main">
      <div class="selected-pane">
        <Tag v-for="(item, i) in selectedData" :key="item.id" :closable="true" class="selected-pane-tag" @close="removeData(i)">
          {{ item.orgNameTree }}
        </Tag>
      </div>
      <div class="select-pane">
        <div class="select-pane-tool">
          <Tabs v-model:active-key="activeKey" :tab-bar-gutter="20" class="select-pane-tool-tabs" @change="onTabChange">
            <TabPane key="organize" tab="组织架构" />
            <TabPane key="position" tab="岗位" />
            <TabPane key="role" tab="角色" />
            <template #rightExtra>
              <Input v-model:value="query.keyword" :placeholder="$t('common.enterKeyword')" allow-clear @change="debounceHandleSearch" />
            </template>
          </Tabs>
          <div class="select-pane-main">
            <template v-if="!query.hasPage">
              <BasicTree
                ref="orgTreeRef"
                class="tree-main select-pane-item"
                v-bind="getOrgTreeBindValue"
                v-if="activeKey === 'organize' || activeKey === 'position'" />
              <BasicTree ref="posTreeRef" class="tree-main select-pane-item" v-bind="getPosTreeBindValue" v-if="activeKey === 'position'" />
            </template>
            <template v-if="(activeKey === 'organize' || activeKey === 'position') && query.hasPage">
              <ScrollContainer class="select-pane-list select-pane-item" ref="infiniteOrgBody" v-loading="orgLoading && query.currentPage === 1">
                <div
                  v-for="(item, i) in orgTreeData"
                  :key="i"
                  class="select-pane-list__item"
                  :class="{ 'select-pane-list__item-active': listActiveKey === item.id }"
                  @click="handleNodeClick(item)">
                  <div class="select-pane-list__item-title">
                    <i :class="item.icon" v-if="item.icon" class="mr-[6px]"></i>
                    <span :title="item.orgNameTree">{{ item.orgNameTree }}</span>
                  </div>
                  <div class="select-pane-list__item-action">
                    <Checkbox :checked="selectedIds.includes(item.id)" />
                  </div>
                </div>
                <jnpf-empty v-if="orgTreeData.length === 0" />
              </ScrollContainer>
            </template>
            <ScrollContainer
              class="select-pane-list select-pane-item"
              ref="infiniteBody"
              v-loading="lastLoading && query.currentPage === 1"
              v-if="activeKey === 'role'">
              <div v-for="(item, i) in lastList" :key="i" class="select-pane-list__item" @click="handleNodeClick(item)">
                <div class="select-pane-list__item-title">
                  <i :class="item.icon" class="mr-[6px]" v-if="item.icon"></i>
                  <span :title="item.fullName" v-if="['organize', 'position'].includes(activeKey)">{{ item.fullName }}</span>
                  <span :title="item.orgNameTree" v-else>{{ item.orgNameTree }}</span>
                </div>
                <div class="select-pane-list__item-action">
                  <Checkbox :checked="selectedIds.includes(item.id)" />
                </div>
              </div>
              <jnpf-empty v-if="lastList.length === 0" />
            </ScrollContainer>
          </div>
        </div>
      </div>
    </div>
  </BasicModal>
</template>
