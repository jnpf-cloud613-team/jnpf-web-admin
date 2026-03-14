<script lang="ts" setup>
import type { TreeActionType } from '@jnpf/ui';

import { nextTick, reactive, ref, toRefs, unref } from 'vue';

import { useMessage } from '@jnpf/hooks';
import { BasicTree } from '@jnpf/ui';
import { BasicModal, useModalInner } from '@jnpf/ui/modal';

import { getFolderTree, moveTo } from '#/api/teamwork/document';
import folderImg from '#/assets/images/document/folder.png';

interface State {
  treeData: any[];
  loading: boolean;
  ids: string;
  toId: string;
}

const emit = defineEmits(['register', 'reload']);
const { createMessage } = useMessage();
const [registerModal, { changeOkLoading, closeModal }] = useModalInner(init);
const treeRef = ref<Nullable<TreeActionType>>(null);
const state = reactive<State>({
  treeData: [],
  loading: false,
  ids: '',
  toId: '',
});
const { treeData, loading } = toRefs(state);

function init(data) {
  state.ids = data.ids;
  state.toId = data.parentId == '0' ? '-1' : data.parentId;
  state.loading = true;
  getFolderTree(state.ids).then((res) => {
    state.treeData = res.data.list;
    state.loading = false;
    nextTick(() => {
      getTree().setSelectedKeys([state.toId]);
    });
  });
}
function getTree() {
  const tree = unref(treeRef);
  if (!tree) throw new Error('tree is null!');
  return tree;
}
function handleSelect(keys) {
  if (!keys.length) return (state.toId = '');
  if (state.toId == keys[0]) return;
  state.toId = keys[0];
}
function handleSubmit() {
  const toId = state.toId == '-1' ? '0' : state.toId;
  if (!toId) return createMessage.warning('请选择移动目录');
  changeOkLoading(true);
  moveTo(toId, state.ids)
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
  <BasicModal v-bind="$attrs" @register="registerModal" title="移动" :width="450" @ok="handleSubmit" class="jnpf-tree-modal" ok-text="移动到此">
    <div class="h-[350px]">
      <BasicTree class="tree-main" :tree-data="treeData" default-expand-all @select="handleSelect" ref="treeRef" :loading="loading">
        <template #title="{ fullName }"><img :src="folderImg" class="mr-[6px] h-[16px] w-[16px]" />{{ fullName }}</template>
      </BasicTree>
    </div>
  </BasicModal>
</template>
<style lang="scss">
.jnpf-tree-modal {
  .ant-modal-body {
    & > .scrollbar {
      padding: 20px !important;
    }
  }
}
</style>
