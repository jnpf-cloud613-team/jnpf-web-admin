<script lang="ts" setup>
import type { TreeActionType } from '@jnpf/ui';

import { nextTick, reactive, ref, toRefs, unref } from 'vue';

import { BasicLeftTree, MonacoEditor } from '@jnpf/ui';
import { BasicModal, useModal, useModalInner } from '@jnpf/ui/modal';

import { codePreview } from '#/api/onlineDev/visualDev';
import logoImg from '#/assets/images/jnpf.png';
import { $t } from '#/locales';

import DiffPreviewModal from './DiffPreviewModal.vue';

interface State {
  treeData: any[];
  currentId: string;
  currentContent: string;
  editorOptions: any;
  editorLanguage: string;
  key: number;
  fullName: string;
  data: any;
}

defineEmits(['register']);
const leftTreeRef = ref<Nullable<TreeActionType>>(null);
const [registerModal, { closeModal, changeLoading }] = useModalInner(init);
const state = reactive<State>({
  treeData: [],
  currentId: '',
  currentContent: '',
  editorOptions: {
    readOnly: true,
    scrollBeyondLastLine: true,
    minimap: {
      enabled: true,
    },
  },
  editorLanguage: 'html',
  key: Date.now(),
  fullName: '',
  data: {},
});
const { treeData, currentContent, editorOptions, editorLanguage, key, fullName, data } = toRefs(state);
const [registerDiffPreviewModal, { openModal: openDiffPreviewModal }] = useModal();

function init(data) {
  state.fullName = data.fullName || '';
  state.data = data;
  state.treeData = [];
  state.currentId = '';
  state.currentContent = '';
  state.key = Date.now();
  changeLoading(true);
  const query = {
    module: data.module || 'system',
    description: data.description,
    modulePackageName: data.modulePackageName || '',
    enableFlow: data.enableFlow,
  };
  codePreview(data.id, query).then((res) => {
    state.treeData = res.data.list.map((o) => ({ ...o, disabled: true }));
    state.currentId = state.treeData[0].children[0].id;
    state.currentContent = state.treeData[0].children[0].fileContent;
    state.editorLanguage = ['app', 'web'].includes(state.treeData[0].children[0].fileType) ? 'html' : 'java';
    nextTick(() => {
      const leftTree = unref(leftTreeRef);
      leftTree?.setSelectedKeys([state.currentId]);
      changeLoading(false);
    });
  });
}
function handleTreeSelect(id, node) {
  state.key = Date.now();
  state.currentId = id;
  state.currentContent = node.fileContent;
  state.editorLanguage = ['app', 'web'].includes(node.fileType) ? 'html' : 'java';
}
</script>
<template>
  <BasicModal
    v-bind="$attrs"
    @register="registerModal"
    default-fullscreen
    :footer="null"
    :closable="false"
    :keyboard="false"
    class="jnpf-full-modal full-modal designer-modal">
    <template #title>
      <div class="jnpf-full-modal-header">
        <div class="header-title">
          <img :src="logoImg" class="header-logo" />
          <span class="header-dot"></span>
          <a-tooltip :title="fullName">
            <p class="header-txt">{{ fullName }}</p>
          </a-tooltip>
        </div>
        <a-steps :current="1" type="navigation" size="small" class="header-steps tab-steps">
          <a-step title="代码预览" />
        </a-steps>
        <a-space class="options" :size="10">
          <a-button @click="openDiffPreviewModal(true, { ...data })">代码对比</a-button>
          <a-button @click="closeModal()">{{ $t('common.closeText') }}</a-button>
        </a-space>
      </div>
    </template>
    <div class="jnpf-content-wrapper">
      <div class="jnpf-content-wrapper-left">
        <BasicLeftTree :show-search="false" ref="leftTreeRef" :field-names="{ title: 'fileName' }" :tree-data="treeData" @select="handleTreeSelect" />
      </div>
      <div class="jnpf-content-wrapper-center">
        <div class="jnpf-content-wrapper-content bg-white">
          <MonacoEditor v-model="currentContent" :options="editorOptions" :language="editorLanguage" :key="key" />
        </div>
      </div>
    </div>
  </BasicModal>
  <DiffPreviewModal @register="registerDiffPreviewModal" />
</template>
