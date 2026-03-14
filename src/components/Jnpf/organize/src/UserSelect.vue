<script lang="ts" setup>
import type { ScrollActionType, TreeActionType } from '@jnpf/ui';

import { computed, nextTick, reactive, ref, toRefs, unref, watch } from 'vue';

import { useAttrs, useGlobSetting, useMessage } from '@jnpf/hooks';
import { AButton, BasicTree, ScrollContainer } from '@jnpf/ui';
import { ModalClose, ModalFooter } from '@jnpf/ui/modal';

import { useUserStore } from '@vben/stores';

import { useDebounceFn } from '@vueuse/core';
import { Modal as AModal, Avatar, Checkbox, Form, Input, Radio, Select, TabPane, Tabs, Tag } from 'ant-design-vue';
import { cloneDeep, pick } from 'lodash-es';

import { getOrganizeSelector } from '#/api/permission/organize';
import { getPositionSelectorTree } from '#/api/permission/position';
import { getSelectedUserList, getUserInfoList, getUserSelector } from '#/api/permission/user';
import { $t } from '#/locales';
import { useOrganizeStore } from '#/store';

import { userSelectProps } from './props';

interface State {
  ableQuery: any;
  activeKey: string;
  finish: boolean;
  innerValue: any[] | string | undefined;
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
  visible: boolean;
}

defineOptions({ inheritAttrs: false, name: 'JnpfUserSelect' });

const props = defineProps(userSelectProps);
const emit = defineEmits(['update:value', 'change', 'labelChange']);
const attrs: any = useAttrs({ excludeDefaultKeys: false });
const userStore = useUserStore();
const organizeStore = useOrganizeStore();
const globSetting = useGlobSetting();
const apiUrl = ref(globSetting.apiURL);
const orgTreeRef = ref<Nullable<TreeActionType>>(null);
const posTreeRef = ref<Nullable<TreeActionType>>(null);
const infiniteBody = ref<Nullable<ScrollActionType>>(null);
const state = reactive<State>({
  ableQuery: { ids: [] },
  activeKey: '',
  finish: false,
  innerValue: '',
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
  visible: false,
  listActiveKey: '',
});
const { activeKey, innerValue, lastList, lastLoading, options, query, selectedData, selectedIds, treeData, visible, listActiveKey } = toRefs(state);
const formItemContext = Form.useInjectFormItemContext();
const systemFieldList = [{ fullName: '当前用户', id: '@userId', orgNameTree: '当前用户' }];
const { createMessage } = useMessage();
const defaultUserQuery = {
  enabledMark: 12,
  groupId: '',
  organizeId: '',
  positionId: '',
  roleId: '',
};
const debounceHandleSearch = useDebounceFn(handleSearch, 300);

const getCurrList: any = computed(() => {
  const userInfo: any = userStore.getUserInfo || {};
  const current = {
    fullName: `${userInfo.userName}/${userInfo.userAccount}`,
    headIcon: userInfo.headIcon,
    id: userInfo.userId,
    realName: userInfo.userName,
  };
  return [current];
});
const getSelectBindValue: any = computed(() => ({
  ...pick(props, ['placeholder', 'disabled', 'size', 'allowClear']),
  class: unref(attrs).class ? `w-full ${unref(attrs).class}` : 'w-full',
  fieldNames: { label: 'fullName', value: 'id' },
  mode: props.multiple ? 'multiple' : '',
  open: false,
  showArrow: true,
  showSearch: false,
}));
const getOrgTreeBindValue = computed(() => {
  const key = Date.now();
  const data: any = {
    key,
    loadData: onLoadData,
    loading: state.orgLoading,
    onSelect: handleOrgSelect,
    treeData: state.orgTreeData,
  };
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
  };
  return data;
});

watch(
  () => unref(props.value),
  () => {
    setValue();
  },
  { immediate: true },
);
watch(
  () => state.selectedData,
  (val) => {
    state.selectedIds = val.map((o) => o.id);
  },
  { deep: true },
);

function setValue() {
  if (!props.value || props.value.length === 0) return setNullValue();
  const ids = props.multiple ? (props.value as any[]) : [props.value];
  const hasSysItem = ids.includes('@userId');
  const realIds = ids.filter((o) => o !== '@userId');
  if (!realIds.length) return setOptions([], hasSysItem);
  getUserInfoList(realIds).then((res) => {
    setOptions(res.data.list || [], hasSysItem);
  });
}
function setOptions(data, hasSysItem) {
  if (!props.value || props.value.length === 0) return setNullValue();
  const selectedList: any[] = data;
  if (hasSysItem) selectedList.push(...systemFieldList);
  const innerIds = selectedList.map((o) => o.id);
  state.innerValue = props.multiple ? innerIds : innerIds[0];
  state.options = cloneDeep(selectedList);
  state.selectedData = cloneDeep(selectedList);
  const labels = selectedData.value.map((o) => o.fullName).join(',');
  emit('labelChange', labels);
}
function setNullValue() {
  state.innerValue = props.multiple ? [] : undefined;
  state.options = [];
  state.selectedData = [];
}
function onChange(_val, option) {
  state.selectedData = option || [];
  handleSubmit();
}
function onTagClose(i) {
  removeData(i);
  handleSubmit();
}
function openSelectModal() {
  if (props.disabled) return;
  state.visible = true;
  state.activeKey = '1';
  onTabChange();
  setValue();
}
function handleCancel() {
  state.visible = false;
}
function onTabChange() {
  state.query.hasPage = 0;
  state.query.keyword = '';
  initData();
  nextTick(() => {
    bindScroll();
  });
}
function handleSearch(e) {
  const value = e.target.value;
  if (state.lastLoading) return;
  if (state.activeKey !== '1') state.activeKey = '1';
  state.query.keyword = value || '';
  state.query.hasPage = state.query.keyword ? 1 : 0;
  if (state.query.hasPage) {
    state.userQuery = { ...defaultUserQuery };
    nextTick(() => {
      bindScroll();
    });
  }
  initData();
}
function handleOrgSelect(keys) {
  if (keys.length === 0) return;
  const data = getOrgTree().getSelectedNode(keys[0]);
  state.activeKey == 'organize' ? handleListNodeClick(data) : getPosTreeData(keys[0]);
}
// 获取岗位树
function getPosTreeData(id) {
  state.loading = true;
  getPositionSelectorTree({ organizeId: id })
    .then((res) => {
      state.treeData = res.data.list || [];
      if (state.treeData.length > 0) {
        nextTick(() => {
          if (state.activeKey !== 'position') return;
          const keys = [state.treeData[0].id];
          getPosTree().setSelectedKeys(keys);
          handleSelect(keys);
        });
      } else {
        state.lastList = [];
      }
      state.loading = false;
    })
    .catch(() => {
      state.loading = false;
    });
}
function handleSelect(keys) {
  if (keys.length === 0) return;
  const data = getPosTree().getSelectedNode(keys[0]);
  handleListNodeClick(data);
}
function handleListNodeClick(data) {
  state.listActiveKey = data.id;
  const key = `${state.activeKey === '1' ? 'group' : state.activeKey}Id`;
  state.userQuery = { ...defaultUserQuery, [key]: state.listActiveKey };
  state.lastList = [];
  state.finish = false;
  state.query.currentPage = 1;
  getLastList();
}
function handleNodeClick(data) {
  const index = state.selectedData.findIndex((o) => o.id === data.id);
  if (index !== -1) return state.selectedData.splice(index, 1);
  props.multiple ? state.selectedData.push(data) : (state.selectedData = [data]);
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
function handleSubmit() {
  const ids = state.selectedData.map((o) => o.id);
  if (props.required && !ids.length) {
    createMessage.warning('至少选择一个用户');
    return;
  }
  state.options = state.selectedData;
  state.innerValue = props.multiple ? ids : ids[0];
  if (props.multiple) {
    emit('update:value', ids);
    emit('change', ids, state.options);
  } else {
    emit('update:value', ids[0] || '');
    emit('change', ids[0] || '', state.options[0]);
  }
  formItemContext.onFieldChange();
  handleCancel();
}
function bindScroll() {
  const bodyRef = infiniteBody.value;
  const vBody = bodyRef?.getScrollWrap();
  vBody?.addEventListener('scroll', () => {
    if (vBody.scrollTop > 0 && vBody.scrollHeight - vBody.clientHeight - vBody.scrollTop <= 200 && !state.lastLoading && !state.finish) {
      state.query.currentPage += 1;
      getLastList();
    }
  });
}
function onLoadData(node) {
  state.parentId = node.id;
  return new Promise((resolve: (value?: unknown) => void) => {
    getOrganizeSelector({ parentId: state.parentId }).then((res) => {
      const list = res.data.list;
      getOrgTree().updateNodeByKey(node.eventKey, { isLeaf: list.length === 0, children: list });
      resolve();
    });
  });
}
function getOrgList() {
  state.orgLoading = true;
  getOrganizeSelector({ parentId: state.parentId })
    .then((res) => {
      state.orgTreeData = res.data.list;
      if (state.orgTreeData.length > 0 && state.parentId == '0') {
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
function getLastList() {
  if (props.selectType === 'all') return getUserData();
  getAbleList();
}
function getUserData() {
  const oldActiveKey = state.activeKey;
  state.lastLoading = true;
  const query = { ...state.query, ...state.userQuery };
  getUserSelector(query)
    .then((res) => {
      state.lastLoading = false;
      if (state.activeKey !== oldActiveKey) return;
      state.finish = res.data.list.length < state.query.pageSize;
      state.lastList = [...state.lastList, ...res.data.list];
    })
    .catch(() => {
      state.lastLoading = false;
    });
}
function getAbleList() {
  state.lastLoading = true;
  if (!state.ableQuery.ids?.length) return (state.lastLoading = false);
  const query = { ...state.query, ...state.ableQuery };
  getSelectedUserList(query)
    .then((res) => {
      state.finish = res.data.list.length < state.query.pageSize;
      state.lastList = [...state.lastList, ...res.data.list];
      state.lastLoading = false;
    })
    .catch(() => {
      state.lastLoading = false;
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
  if (props.selectType === 'all') {
    switch (state.activeKey) {
      case '1': {
        if (state.query.keyword) return getLastList();
        const res = await organizeStore.getGroupList();
        state.treeData = [{ fullName: '全部用户', icon: 'icon-ym icon-ym-generator-group1', id: '' }, ...res];
        handleListNodeClick(state.treeData[0]);
        break;
      }
      case 'current': {
        state.lastList = unref(getCurrList);
        break;
      }
      case 'organize':
      case 'position': {
        getOrgList();
        break;
      }
      case 'role': {
        state.treeData = await organizeStore.getRoleList();
        state.treeData[0] && state.treeData[0] && handleListNodeClick(state.treeData[0]);
        break;
      }
      case 'system': {
        state.lastList = cloneDeep(systemFieldList);
        break;
      }
      default: {
        state.treeData = [];
      }
    }
  } else {
    if (props.selectType === 'custom') {
      state.ableQuery = { ids: props.ableIds };
    } else {
      const ableIds = props.ableRelationIds ? (Array.isArray(props.ableRelationIds) ? props.ableRelationIds : [props.ableRelationIds]) : [];
      state.ableQuery = { ids: ableIds.map((o) => `${o}--${props.selectType}`) };
    }
    getLastList();
  }
}
</script>

<template>
  <div @click="openSelectModal" v-if="$slots.action">
    <slot name="action"></slot>
  </div>
  <template v-else>
    <div v-if="buttonType === 'button'" :class="[$attrs.class]" class="select-tag-list">
      <AButton pre-icon="icon-ym icon-ym-btn-add" :type="buttonShowType" @click="openSelectModal">{{ modalTitle }}</AButton>
      <div class="tags" v-if="showSelectedList">
        <Tag v-for="(item, i) in options" :key="item.id" :closable="!disabled" class="!mt-[10px]" @close="onTagClose(i)">{{ item.fullName }}</Tag>
      </div>
    </div>
    <Select v-bind="getSelectBindValue" v-else v-model:value="innerValue" :options="options" @change="onChange" @click="openSelectModal" />
  </template>
  <AModal v-model:open="visible" :keyboard="false" :mask-closable="false" title="选择用户" :width="800" centered class="common-select-modal">
    <template #closeIcon>
      <ModalClose :can-fullscreen="false" @cancel="handleCancel" />
    </template>
    <template #footer>
      <ModalFooter @cancel="handleCancel" @ok="handleSubmit">
        <template #insertFooter v-if="multiple">
          <div class="float-left">
            <span class="mr-[10px]">{{ $t('component.jnpf.common.selected') }}({{ selectedData.length }})</span>
            <span class="remove-all-btn" @click="removeAll">{{ $t('component.jnpf.common.clearAll') }}</span>
          </div>
        </template>
      </ModalFooter>
    </template>
    <div class="common-select-modal-main">
      <div class="selected-pane">
        <Tag v-for="(item, i) in selectedData" :key="item.id" :closable="true" class="selected-pane-tag" @close="removeData(i)">
          {{ item.fullName }}
        </Tag>
      </div>
      <div class="select-pane">
        <div class="select-pane-tool">
          <Tabs v-model:active-key="activeKey" :tab-bar-gutter="20" class="select-pane-tool-tabs" @change="onTabChange">
            <TabPane key="1" tab="用户" />
            <template v-if="selectType === 'all'">
              <TabPane key="organize" tab="组织架构" />
              <TabPane key="position" tab="岗位" />
              <TabPane key="role" tab="角色" />
              <TabPane key="current" tab="当前用户" />
              <TabPane key="system" tab="动态参数" v-if="hasSys" />
            </template>
            <template #rightExtra>
              <Input v-model:value="query.keyword" :placeholder="$t('common.enterKeyword')" allow-clear @change="debounceHandleSearch" />
            </template>
          </Tabs>
          <div class="select-pane-main">
            <template v-if="selectType === 'all' && !query.hasPage">
              <ScrollContainer class="select-pane-list select-pane-item" v-if="activeKey === '1' || activeKey === 'role'">
                <div
                  v-for="(item, i) in treeData"
                  :key="i"
                  class="select-pane-list__item"
                  :class="{ 'select-pane-list__item-active': listActiveKey === item.id }"
                  @click="handleListNodeClick(item)">
                  <div class="select-pane-list__item-title">
                    <i :class="item.icon" v-if="item.icon" class="mr-[6px]"></i>
                    <span :title="item.fullName">{{ item.fullName }}</span>
                  </div>
                </div>
                <jnpf-empty v-if="treeData.length === 0" />
              </ScrollContainer>
              <BasicTree
                ref="orgTreeRef"
                class="tree-main select-pane-item"
                v-bind="getOrgTreeBindValue"
                v-if="activeKey === 'organize' || activeKey === 'position'" />
              <BasicTree ref="posTreeRef" class="tree-main select-pane-item" v-bind="getPosTreeBindValue" v-if="activeKey === 'position'" />
            </template>
            <ScrollContainer class="select-pane-list select-pane-item" ref="infiniteBody" v-loading="lastLoading && query.currentPage === 1">
              <div v-for="(item, i) in lastList" :key="i" class="select-pane-list__item" @click="handleNodeClick(item)">
                <div class="select-pane-list__item-title">
                  <Avatar :size="26" :src="apiUrl + item.headIcon" class="select-pane-list__item--headIcon" v-if="item.headIcon" />
                  <i :class="item.icon" class="mr-[6px]" v-if="item.icon && !item.headIcon"></i>
                  <span :title="item.fullName">{{ item.fullName }}</span>
                </div>
                <div class="select-pane-list__item-action">
                  <Checkbox :checked="selectedIds.includes(item.id)" v-if="multiple" />
                  <Radio :checked="selectedIds.includes(item.id)" v-else />
                </div>
              </div>
              <jnpf-empty v-if="lastList.length === 0" />
            </ScrollContainer>
          </div>
        </div>
      </div>
    </div>
  </AModal>
</template>
