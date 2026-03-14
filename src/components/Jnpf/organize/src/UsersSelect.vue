<script lang="ts" setup>
import type { ScrollActionType, TreeActionType } from '@jnpf/ui';

import { computed, nextTick, reactive, ref, toRefs, unref, watch } from 'vue';

import { useAttrs, useGlobSetting, useMessage } from '@jnpf/hooks';
import { AButton, BasicTree, ScrollContainer } from '@jnpf/ui';
import { ModalClose, ModalFooter } from '@jnpf/ui/modal';

import { useDebounceFn } from '@vueuse/core';
import { Modal as AModal, Avatar, Checkbox, Form, Input, Radio, Select, TabPane, Tabs, Tag } from 'ant-design-vue';
import { cloneDeep, pick } from 'lodash-es';

import { getOrganizeSelector } from '#/api/permission/organize';
import { getPositionSelector, getPositionSelectorTree } from '#/api/permission/position';
import { getSelectedList, getUserSelector } from '#/api/permission/user';
import { $t } from '#/locales';
import { useOrganizeStore } from '#/store';

import { usersSelectProps } from './props';

interface State {
  ableQuery: any;
  activeKey: string;
  cacheList: any[];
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

defineOptions({ inheritAttrs: false, name: 'JnpfUsersSelect' });

const props = defineProps(usersSelectProps);
const emit = defineEmits(['update:value', 'change', 'labelChange']);
const attrs: any = useAttrs({ excludeDefaultKeys: false });
const organizeStore = useOrganizeStore();
const globSetting = useGlobSetting();
const apiUrl = ref(globSetting.apiURL);
const orgTreeRef = ref<Nullable<TreeActionType>>(null);
const posTreeRef = ref<Nullable<TreeActionType>>(null);
const infiniteBody = ref<Nullable<ScrollActionType>>(null);
const infiniteOrgBody = ref<Nullable<ScrollActionType>>(null);
const state = reactive<State>({
  ableQuery: { ids: [] },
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
  visible: false,
  listActiveKey: '',
});
const { activeKey, innerValue, lastList, lastLoading, options, query, selectedData, selectedIds, treeData, orgTreeData, orgLoading, visible, listActiveKey } =
  toRefs(state);
const formItemContext = Form.useInjectFormItemContext();
const systemFieldList = [{ fullName: '当前用户', id: '@userId', orgNameTree: '当前用户' }];
const { createMessage } = useMessage();
const organizeSubList: any = [
  { fullName: '当前组织', id: '--org', orgNameTree: '' },
  { fullName: '当前组织及子组织', id: '--subOrg', orgNameTree: '及子组织' },
  { fullName: '当前组织及子孙组织', id: '--progenyOrg', orgNameTree: '及子孙组织' },
];
const positionSubList: any = [
  { fullName: '当前岗位', id: '--pos', orgNameTree: '' },
  { fullName: '当前岗位及子岗位', id: '--subPos', orgNameTree: '及子岗位' },
  { fullName: '当前岗位及子孙岗位', id: '--progenyPos', orgNameTree: '及子孙岗位' },
];
const defaultUserQuery = {
  enabledMark: 12,
  groupId: '',
  organizeId: '',
  positionId: '',
  roleId: '',
};
const debounceHandleSearch = useDebounceFn(handleSearch, 300);

const getSelectBindValue: any = computed(() => ({
  ...pick(props, ['placeholder', 'disabled', 'size', 'allowClear']),
  class: unref(attrs).class ? `w-full ${unref(attrs).class}` : 'w-full',
  fieldNames: { label: 'orgNameTree', value: 'id' },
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
  getSelectedList(ids).then((res) => {
    setOptions(res.data.list || []);
  });
}
function setOptions(data) {
  if (!props.value || props.value.length === 0) return setNullValue();
  const selectedList: any[] = data;
  const innerIds = selectedList.map((o) => o.id);
  state.innerValue = props.multiple ? innerIds : innerIds[0];
  state.options = cloneDeep(selectedList);
  state.selectedData = cloneDeep(selectedList);
  const labels = selectedData.value.map((o) => o.orgNameTree).join(',');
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
  state.activeKey = 'user';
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
  state.query.keyword = value || '';
  state.query.hasPage = state.query.keyword ? 1 : 0;
  if (state.query.hasPage) {
    if (state.activeKey === 'user') {
      state.userQuery = { ...defaultUserQuery };
      nextTick(() => {
        bindScroll();
      });
    }
    if (state.activeKey === 'organize' || state.activeKey === 'position') {
      state.parentId = '0';
      nextTick(() => {
        bindOrgScroll();
      });
    }
  }
  initData();
}
function handleOrgSelect(keys) {
  if (keys.length === 0) return;
  const data = getOrgTree().getSelectedNode(keys[0]);
  state.activeKey == 'organize' ? getSubData(data) : getPosTreeData(keys[0]);
}
function getSubData(item) {
  const subList = state.activeKey === 'organize' ? organizeSubList : positionSubList;
  const data: any = [];
  for (const element of subList) {
    data.push({ ...item, fullName: element.fullName, icon: '', id: `${item.id}${element.id}`, orgNameTree: item.orgNameTree + element.orgNameTree });
  }
  state.lastList = data;
}
// 获取岗位树
function getPosTreeData(id) {
  state.loading = true;
  getPositionSelectorTree({ organizeId: id })
    .then((res) => {
      state.treeData = res.data.list || [];
      if (state.treeData.length > 0) {
        nextTick(() => {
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
  getSubData(data);
}
function handleListNodeClick(data) {
  state.listActiveKey = data.id;
  const key = `${state.activeKey === 'user' ? 'group' : state.activeKey}Id`;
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
  if (state.activeKey !== 'user') return;
  const bodyRef = infiniteBody.value;
  const vBody = bodyRef?.getScrollWrap();
  vBody?.addEventListener('scroll', () => {
    if (vBody.scrollTop > 0 && vBody.scrollHeight - vBody.clientHeight - vBody.scrollTop <= 200 && !state.lastLoading && !state.finish) {
      state.query.currentPage += 1;
      getLastList();
    }
  });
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
  state.parentId = node.id;
  return new Promise((resolve: (value?: unknown) => void) => {
    getOrganizeSelector({ parentId: state.parentId }).then((res) => {
      const list = res.data.list;
      getOrgTree().updateNodeByKey(node.eventKey, { isLeaf: list.length === 0, children: list });
      resolve();
    });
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
      if (state.orgTreeData.length && state.query.currentPage) {
        state.listActiveKey = state.orgTreeData[0].id;
        getSubData(state.orgTreeData[0]);
      }
      state.orgLoading = false;
    })
    .catch(() => {
      state.orgLoading = false;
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
  state.lastLoading = true;
  const query = { ...state.query, ...state.userQuery };
  getUserSelector(query)
    .then((res) => {
      const list = res.data.list.map((o) => ({ ...o, id: `${o.id}--user`, orgNameTree: o.orgNameTree || o.fullName }));
      state.finish = list.length < state.query.pageSize;
      state.lastList = [...state.lastList, ...list];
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
  switch (state.activeKey) {
    case 'group': {
      const res = await organizeStore.getGroupList();
      state.cacheList = res.map((o) => ({ ...o, id: `${o.id}--group`, orgNameTree: o.orgNameTree || o.fullName }));
      state.lastList = state.cacheList.filter((o) => o.orgNameTree.includes(state.query.keyword));
      break;
    }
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
    case 'system': {
      state.lastList = cloneDeep(systemFieldList);
      break;
    }
    case 'user': {
      if (state.query.keyword) return getLastList();
      const list = await organizeStore.getGroupList();
      state.treeData = [{ fullName: '全部用户', icon: 'icon-ym icon-ym-generator-group1', id: '' }, ...list];
      handleListNodeClick(state.treeData[0]);
      break;
    }
    default: {
      state.treeData = [];
    }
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
        <Tag v-for="(item, i) in options" :key="item.id" :closable="!disabled" class="!mt-[10px]" @close="onTagClose(i)">{{ item.orgNameTree }}</Tag>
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
          {{ item.orgNameTree }}
        </Tag>
      </div>
      <div class="select-pane">
        <div class="select-pane-tool">
          <Tabs v-model:active-key="activeKey" :tab-bar-gutter="20" class="select-pane-tool-tabs" @change="onTabChange">
            <TabPane key="user" tab="用户" />
            <TabPane key="organize" tab="组织架构" />
            <TabPane key="position" tab="岗位" />
            <TabPane key="role" tab="角色" />
            <TabPane key="group" tab="用户组" />
            <TabPane key="system" tab="动态参数" v-if="hasSys" />
            <template #rightExtra>
              <Input v-model:value="query.keyword" :placeholder="$t('common.enterKeyword')" allow-clear @change="debounceHandleSearch" />
            </template>
          </Tabs>
          <div class="select-pane-main">
            <ScrollContainer class="select-pane-list select-pane-item" v-if="activeKey === 'user' && !query.hasPage">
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
                  @click="getSubData(item)">
                  <div class="select-pane-list__item-title">
                    <i :class="item.icon" v-if="item.icon" class="mr-[6px]"></i>
                    <span :title="item.orgNameTree">{{ item.orgNameTree }}</span>
                  </div>
                </div>
                <jnpf-empty v-if="orgTreeData.length === 0" />
              </ScrollContainer>
            </template>
            <ScrollContainer class="select-pane-list select-pane-item" ref="infiniteBody" v-loading="lastLoading && query.currentPage === 1">
              <div v-for="(item, i) in lastList" :key="i" class="select-pane-list__item" @click="handleNodeClick(item)">
                <div class="select-pane-list__item-title">
                  <Avatar :size="26" :src="apiUrl + item.headIcon" class="select-pane-list__item--headIcon" v-if="item.headIcon" />
                  <i :class="item.icon" class="mr-[6px]" v-if="item.icon && !item.headIcon"></i>
                  <span :title="item.fullName" v-if="['organize', 'position'].includes(activeKey)">{{ item.fullName }}</span>
                  <span :title="item.orgNameTree" v-else>{{ item.orgNameTree }}</span>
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
