<script lang="ts" setup>
import type { BasicColumn } from '@jnpf/ui/vxeTable';

import { computed, nextTick, ref, watch } from 'vue';

import { ModalClose } from '@jnpf/ui/modal';
import { BasicVxeTable, useVxeTable } from '@jnpf/ui/vxeTable';

import { Modal as AModal, Form } from 'ant-design-vue';
import { pick } from 'lodash-es';

import { getSendConfigSelect } from '#/api/msgCenter/sendConfig';
import { $t } from '#/locales';

defineOptions({ inheritAttrs: false });
const props = defineProps({
  value: { default: '' },
  title: { type: String, default: '' },
  placeholder: { type: String, default: '请选择' },
  disabled: { type: Boolean, default: false },
  allowClear: { type: Boolean, default: true },
  size: { type: String, default: 'default' },
  messageSource: { type: String, default: '2' }, // 1-公告 2-流程 3-系统 4-日程
});
const emit = defineEmits(['update:value', 'change']);
const formItemContext = Form.useInjectFormItemContext();
const innerValue = ref(undefined);
const visible = ref(false);
const options = ref<any[]>([]);
const columns: BasicColumn[] = [
  { title: '名称', dataIndex: 'fullName' },
  { title: '编码', dataIndex: 'enCode' },
];
const [registerTable, { getForm, getSelectRows, setSelectedRowKeys, getSelectRowKeys }] = useVxeTable({
  api: getSendConfigSelect,
  columns,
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
  afterFetch: (data) => {
    if (data) {
      setTimeout(() => {
        setSelectedRowKeys(innerValue.value ? [innerValue.value] : []);
      }, 100);
    }
  },
});

const getSearchInfo = computed(() => ({ messageSource: props.messageSource || '2' }));
const getSelectBindValue = computed(() => {
  return {
    ...pick(props, ['disabled', 'size', 'allowClear', 'placeholder']),
    fieldNames: { label: 'fullName', value: 'id' },
    open: false,
    showSearch: false,
    showArrow: true,
  };
});

watch(
  () => props.value,
  (val) => {
    setValue(val);
  },
  { immediate: true },
);
watch(
  () => props.title,
  (val) => {
    if (val) options.value = [{ id: innerValue.value, fullName: props.title }];
  },
  { immediate: true },
);

function setValue(value) {
  innerValue.value = value || undefined;
  options.value = [{ id: innerValue.value, fullName: props.title }];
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
  innerValue.value = selectRow.id;
  emit('update:value', selectRow.id);
  emit('change', selectRow.id, selectRow);
  formItemContext.onFieldChange();
  handleCancel();
}
</script>

<template>
  <div class="common-container">
    <a-select v-model:value="innerValue" v-bind="getSelectBindValue" :options="options" @change="onChange" @click="openSelectModal" />
    <AModal
      v-model:open="visible"
      title="请选择发送配置"
      :width="800"
      class="common-container-modal"
      @ok="handleSubmit"
      @cancel="handleCancel"
      destroy-on-close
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
