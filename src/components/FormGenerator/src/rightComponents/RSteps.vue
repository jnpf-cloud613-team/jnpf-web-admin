<script lang="ts" setup>
import { computed, inject } from 'vue';

import { useMessage } from '@jnpf/hooks';
import { buildBitUUID } from '@jnpf/utils';

import draggable from 'vuedraggable';

import { $t } from '#/locales';

defineOptions({ inheritAttrs: false });
const props = defineProps(['activeData']);
const { createMessage, createConfirm } = useMessage();
const processStatusOptions = [
  { id: 'wait', fullName: '等待' },
  { id: 'process', fullName: '进行中' },
  { id: 'finish', fullName: '完成' },
  { id: 'error', fullName: '错误' },
];
const getShowType: (() => string | undefined) | undefined = inject('getShowType');
const showType = computed(() => (getShowType as () => string | undefined)());

function addItem() {
  const uuid = buildBitUUID();
  props.activeData.__config__.children.push({
    title: `新步骤${uuid}`,
    name: uuid,
    icon: '',
    __config__: {
      jnpfKey: 'stepItem',
      children: [],
    },
  });
}
function delItem(index) {
  const list = props.activeData.__config__.children;
  if (list.length < 3) return createMessage.warning('最后两项不能删除');
  createConfirm({
    iconType: 'warning',
    title: $t('common.tipTitle'),
    content: '删除后不能撤销，确定要删除吗?',
    onOk: () => {
      props.activeData.__config__.children.splice(index, 1);
    },
  });
}
</script>
<template>
  <a-form-item label="简洁风格">
    <a-switch v-model:checked="activeData.simple" />
  </a-form-item>
  <a-form-item label="当前状态" v-show="showType === 'pc'">
    <jnpf-select v-model:value="activeData.processStatus" :options="processStatusOptions" />
  </a-form-item>
  <a-divider>步骤条配置</a-divider>
  <div class="options-list">
    <draggable v-model="activeData.__config__.children" :animation="300" group="selectItem" handle=".option-drag" item-key="uuid">
      <template #item="{ element, index }">
        <div class="select-item">
          <div class="select-line-icon option-drag">
            <i class="icon-ym icon-ym-darg"></i>
          </div>
          <jnpf-i18n-input v-model:value="element.title" v-model:i18n="element.titleI18nCode" placeholder="步骤名称" />
          <jnpf-icon-picker v-model:value="element.icon" placeholder="请选择" v-show="showType === 'pc'" />
          <div class="close-btn select-line-icon" @click="delItem(index)">
            <i class="icon-ym icon-ym-btn-clearn"></i>
          </div>
        </div>
      </template>
    </draggable>
    <div class="add-btn">
      <a-button type="link" pre-icon="icon-ym icon-ym-btn-add" @click="addItem" class="!px-0">添加步骤</a-button>
    </div>
  </div>
</template>
