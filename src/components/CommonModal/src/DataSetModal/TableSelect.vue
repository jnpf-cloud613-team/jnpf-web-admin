<script lang="ts" setup>
import { computed, nextTick, ref, unref, watch } from 'vue';

import { useAttrs } from '@jnpf/hooks';
import { ModalClose } from '@jnpf/ui/modal';
import { BasicVxeTable, useVxeTable } from '@jnpf/ui/vxeTable';

import { Modal as AModal, Form } from 'ant-design-vue';
import { pick } from 'lodash-es';

import { getDataModelList } from '#/api/systemData/dataModel';
import { $t } from '#/locales';

defineOptions({ inheritAttrs: false });
const props = defineProps({
  value: { default: '' },
  title: { type: String, default: '' },
  placeholder: { type: String, default: '请选择' },
  disabled: { type: Boolean, default: false },
  allowClear: { type: Boolean, default: true },
  size: { type: String, default: 'default' },
  linkId: { type: String, default: '0' },
});
const emit = defineEmits(['update:value', 'change']);
const attrs: any = useAttrs({ excludeDefaultKeys: false });
const formItemContext = Form.useInjectFormItemContext();
const innerValue = ref(undefined);
const visible = ref(false);
const options = ref<any[]>([]);
const columns = [
  { title: '表名', dataIndex: 'table' },
  { title: '说明', dataIndex: 'tableName' },
];
const [registerTable, { getForm, getSelectRows, setSelectedRowKeys, getSelectRowKeys }] = useVxeTable({
  api: getDataModelList,
  columns,
  rowKey: 'table',
  immediate: false,
  useSearchForm: true,
  formConfig: {
    baseColProps: { span: 8 },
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
  tableSetting: { size: false, setting: false },
  rowSelection: { type: 'radio' },
});

const getSearchInfo = computed(() => ({
  linkId: props.linkId,
}));
const getSelectBindValue = computed(() => {
  return {
    ...pick(props, ['disabled', 'size', 'allowClear', 'placeholder']),
    fieldNames: { label: 'tableName', value: 'table' },
    open: false,
    showSearch: false,
    showArrow: true,
    class: unref(attrs).class ? `w-full ${unref(attrs).class}` : 'w-full',
  };
});

watch(
  () => props.value,
  (val) => {
    setValue(val);
  },
  { immediate: true },
);

function setValue(value) {
  innerValue.value = value || undefined;
  options.value = [{ table: innerValue.value, tableName: props.title }];
}
function onChange() {
  options.value = [];
  emit('change', '', {});
}
async function openSelectModal() {
  if (props.disabled) return;
  visible.value = true;
  nextTick(() => {
    getForm().resetFields();
    setSelectedRowKeys(innerValue.value ? [innerValue.value] : []);
  });
}
function handleCancel() {
  visible.value = false;
}
function handleSubmit() {
  if (!getSelectRowKeys().length && !getSelectRows().length) return;
  if (!getSelectRows().length) {
    emit('update:value', innerValue.value);
    emit('change', innerValue.value, options.value[0]);
    formItemContext.onFieldChange();
    handleCancel();
    return;
  }
  const selectRow: any = getSelectRows()[0];
  options.value = getSelectRows();
  innerValue.value = selectRow.table;
  emit('update:value', selectRow.table);
  emit('change', selectRow.table, selectRow);
  formItemContext.onFieldChange();
  handleCancel();
}
</script>

<template>
  <div class="common-container">
    <a-select v-model:value="innerValue" v-bind="getSelectBindValue" :options="options" @change="onChange" @click="openSelectModal" />
    <AModal
      v-model:open="visible"
      title="数据选择"
      :width="800"
      class="common-container-modal"
      @ok="handleSubmit"
      @cancel="handleCancel"
      :mask-closable="false">
      <template #closeIcon>
        <ModalClose :can-fullscreen="false" @cancel="handleCancel" />
      </template>
      <div class="jnpf-content-wrapper">
        <div class="jnpf-content-wrapper-center">
          <div class="jnpf-content-wrapper-content">
            <BasicVxeTable @register="registerTable" :search-info="getSearchInfo" class="jnpf-sub-table" />
          </div>
        </div>
      </div>
    </AModal>
  </div>
</template>
