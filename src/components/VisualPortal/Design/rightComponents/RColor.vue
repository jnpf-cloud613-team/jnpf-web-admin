<script lang="ts" setup>
import { computed } from 'vue';

import { useMessage } from '@jnpf/hooks';

import { $t } from '#/locales';

const props = defineProps(['activeData', 'showType']);
const { createMessage, createConfirm } = useMessage();

const getColumns = computed(() => {
  const color = { title: '颜色', key: 'color1', align: 'center' };
  const color1 = { title: '渐变色', key: 'color2', align: 'center' };
  const action = { title: '操作', key: 'action', align: 'center' };
  return props.showType == 'pc' ? [color, color1, action] : [color, action];
});

function handleAdd() {
  props.activeData.option.colorList.push({ color1: '#1890ff', color2: '#4696DD' });
}
function handleDel(index) {
  createConfirm({
    iconType: 'warning',
    title: $t('common.tipTitle'),
    content: $t('common.delTip'),
    onOk: () => {
      props.activeData.option.colorList.splice(index, 1);
      createMessage.success('删除成功');
    },
  });
}
</script>
<template>
  <a-collapse-panel>
    <template #header>自定义配色设置</template>
    <template v-if="activeData.jnpfKey != 'pieChart' && activeData.jnpfKey != 'radarChart' && showType == 'pc'">
      <a-form-item label="文字颜色">
        <jnpf-color-picker v-model:value="activeData.option.AxisTextStyleColor" size="small" />
      </a-form-item>
      <a-form-item label="轴线颜色">
        <jnpf-color-picker v-model:value="activeData.option.AxisLineStyleColor" size="small" />
      </a-form-item>
    </template>
    <a-table :data-source="activeData.option.colorList" :columns="getColumns" :pagination="false" size="small">
      <template #bodyCell="{ column, record, index }">
        <template v-if="column.key === 'color1' || column.key === 'color2'">
          <jnpf-color-picker v-model:value="record[column.key]" size="small" />
        </template>
        <template v-if="column.key === 'action'">
          <a-button type="link" danger @click="handleDel(index)"><i class="icon-ym icon-ym-delete"></i></a-button>
        </template>
      </template>
    </a-table>
    <div class="table-add-action !mt-unset mb-[15px]" @click="handleAdd()">
      <a-button type="link" pre-icon="icon-ym icon-ym-btn-add">新增</a-button>
    </div>
  </a-collapse-panel>
</template>
