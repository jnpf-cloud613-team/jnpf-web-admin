<script lang="ts" setup>
import { computed, nextTick, reactive } from 'vue';

import { BasicForm, useForm } from '@jnpf/ui/form';
import { BasicModal, useModalInner } from '@jnpf/ui/modal';
import { buildBitUUID } from '@jnpf/utils';

import { $t } from '#/locales';

const props = defineProps({
  type: { type: Number, default: 0 },
});
const emit = defineEmits(['register', 'reload']);

interface State {
  list: any[];
  type: string;
  dataForm: any;
}

const state = reactive<State>({
  list: [],
  type: 'add',
  dataForm: {
    id: '',
    defaultValue: '',
    field: '',
    dataType: '',
    required: 0,
    fieldName: '',
  },
});
const checkName = (_rule, value) => {
  let boo = true;
  // eslint-disable-next-line regexp/no-unused-capturing-group
  const regex = /(^([A-Z]?)*$)|(^[A-Z](_?[A-Z0-9])*_?$)/i;
  if (!regex.test(value)) return Promise.reject(new Error('只能以字母开头且仅包含字母、数字、下划线'));
  for (let i = 0; i < state.list.length; i++) {
    if (value === state.list[i].field && state.dataForm.id !== state.list[i].id) {
      boo = false;
      break;
    }
  }
  if (boo) return Promise.resolve();
  return Promise.reject(new Error('参数名称重复'));
};
const checkDefaultValue = (_rule, value) => {
  let boo = true;
  for (let i = 0; i < state.list.length; i++) {
    if (value === state.list[i].defaultValue && state.dataForm.id !== state.list[i].id) {
      boo = false;
      break;
    }
  }
  if (boo) return Promise.resolve();
  return Promise.reject(new Error('映射字段重复'));
};
const checkField = (_rule, value) => {
  let boo = true;
  for (let i = 0; i < state.list.length; i++) {
    if (value === state.list[i].field && state.dataForm.id !== state.list[i].id) {
      boo = false;
      break;
    }
  }
  if (boo) return Promise.resolve();
  return Promise.reject(new Error('字段名称重复'));
};
const schemas: any[] = [
  {
    field: 'field',
    label: '参数名称',
    component: 'Input',
    componentProps: { placeholder: '请输入' },
    rules: [
      { required: true, trigger: 'blur', message: '必填' },
      { validator: checkName, trigger: 'blur' },
    ],
  },
  {
    field: 'dataType',
    label: '参数类型',
    component: 'Select',
    componentProps: {
      placeholder: '请选择',
      options: [
        { fullName: '字符串', id: 'varchar' },
        { fullName: '整型', id: 'int' },
        { fullName: '日期时间', id: 'datetime' },
        { fullName: '浮点', id: 'decimal' },
      ],
      onChange: onDataTypeChange,
    },
    defaultValue: 'varchar',
    rules: [{ required: true, trigger: 'blur', message: '必填' }],
  },
  {
    ifShow: ({ values }) => values.dataType == 'varchar',
    field: 'defaultValue',
    label: '默认值',
    defaultValue: '',
    component: 'Input',
    componentProps: { placeholder: '请输入' },
    dynamicRules: ({ values }) => (values.required == 0 ? [] : [{ required: true, trigger: 'blur', message: '必填' }]),
  },
  {
    ifShow: ({ values }) => ['decimal', 'int'].includes(values.dataType),
    field: 'defaultValue',
    label: '默认值',
    defaultValue: '',
    component: 'InputNumber',
    componentProps: { placeholder: '请输入' },
    dynamicRules: ({ values }) => (values.required == 0 ? [] : [{ required: true, trigger: 'blur', message: '必填' }]),
  },
  {
    ifShow: ({ values }) => values.dataType == 'datetime',
    field: 'defaultValue',
    label: '默认值',
    defaultValue: '',
    component: 'DatePicker',
    componentProps: { placeholder: '请选择', format: 'YYYY-MM-DD HH:mm:ss' },
    dynamicRules: ({ values }) => (values.required == 0 ? [] : [{ required: true, trigger: 'blur', message: '必填' }]),
  },
  {
    field: 'required',
    label: '必填',
    defaultValue: 0,
    component: 'Switch',
    componentProps: {
      onChange: onRequiredChange,
    },
  },
  {
    field: 'fieldName',
    label: '参数说明',
    defaultValue: '',
    component: 'Input',
    componentProps: { placeholder: '请输入' },
  },
];
const schemas_ = [
  {
    field: 'field',
    label: '字段名称',
    component: 'Input',
    componentProps: { placeholder: '请输入' },
    rules: [
      { required: true, trigger: 'blur', message: '必填' },
      { validator: checkField, trigger: 'blur' },
    ],
  },
  {
    field: 'defaultValue',
    label: '映射字段',
    component: 'Input',
    componentProps: { placeholder: '请输入' },
    rules: [
      { required: true, trigger: 'blur', message: '必填' },
      { validator: checkDefaultValue, trigger: 'blur' },
    ],
  },
];
const [registerForm, { setFieldsValue, resetFields, clearValidate, validate }] = useForm({
  labelWidth: 80,
  schemas: props.type === 0 ? schemas : schemas_,
});
const [registerModal, { closeModal }] = useModalInner(init);

const getTitle = computed(() => (state.type === 'add' ? $t('common.addText') : $t('common.editText')));

function init(data) {
  resetFields();
  clearValidate();
  state.list = data.list;
  if (data.item) {
    state.dataForm = data.item;
    state.type = 'edit';
    setFieldsValue(data.item);
  } else {
    state.dataForm.id = buildBitUUID();
    state.type = 'add';
  }
}
function onDataTypeChange() {
  setFieldsValue({ defaultValue: '' });
}
function onRequiredChange() {
  nextTick(() => clearValidate('defaultValue'));
}
async function handleSubmit() {
  const values = await validate();
  if (!values) return;
  emit('reload', state.type, { id: state.dataForm.id, ...values });
  closeModal();
}
</script>

<template>
  <BasicModal v-bind="$attrs" @register="registerModal" :title="getTitle" @ok="handleSubmit">
    <BasicForm @register="registerForm" />
  </BasicModal>
</template>
