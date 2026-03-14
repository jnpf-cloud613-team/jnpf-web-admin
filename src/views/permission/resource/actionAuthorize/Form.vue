<script lang="ts" setup>
import type { FormSchema } from '@jnpf/ui/form';

import { computed, reactive } from 'vue';

import { useMessage } from '@jnpf/hooks';
import { BasicForm, useForm } from '@jnpf/ui/form';
import { BasicModal, useModalInner } from '@jnpf/ui/modal';

import { create, getInfo, update } from '#/api/system/buttonAuthorize';
import { $t } from '#/locales';

interface State {
  moduleId: string;
  id: string;
}

const emit = defineEmits(['register', 'reload']);
const state = reactive<State>({
  moduleId: '',
  id: '',
});
const schemas: FormSchema[] = [
  {
    field: 'fullName',
    label: '动作名称',
    component: 'Input',
    componentProps: { placeholder: '请输入', maxlength: 50 },
    rules: [{ required: true, trigger: 'blur', message: '必填' }],
  },
  {
    field: 'enCode',
    label: '动作编码',
    component: 'Input',
    componentProps: { placeholder: '请输入', maxlength: 50 },
    rules: [{ required: true, trigger: 'blur', message: '必填' }],
  },
  {
    field: 'sortCode',
    label: '排序',
    component: 'InputNumber',
    defaultValue: 0,
    componentProps: { min: '0', max: '999999', placeholder: '请输入' },
  },
  {
    field: 'enabledMark',
    label: '状态',
    component: 'Switch',
    defaultValue: 1,
  },
  {
    field: 'description',
    label: '说明',
    component: 'Textarea',
    componentProps: { rows: 3, placeholder: '请输入' },
  },
];
const getTitle = computed(() => (state.id ? $t('common.editText') : $t('common.addText')));
const { createMessage } = useMessage();
const [registerForm, { setFieldsValue, validate, resetFields }] = useForm({ labelWidth: 80, schemas });
const [registerModal, { closeModal, changeLoading, changeOkLoading }] = useModalInner(init);

function init(data) {
  resetFields();
  state.id = data.id;
  state.moduleId = data.menuId;
  if (state.id) {
    changeLoading(true);
    getInfo(state.id)
      .then((res) => {
        const data = res.data;
        setFieldsValue(data);
        changeLoading(false);
      })
      .then(() => {
        changeLoading(false);
      });
  }
}
async function handleSubmit() {
  const values = await validate();
  if (!values) return;
  changeOkLoading(true);
  const query = {
    ...values,
    moduleId: state.moduleId,
    id: state.id,
  };
  const formMethod = state.id ? update : create;
  formMethod(query)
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
  <BasicModal v-bind="$attrs" @register="registerModal" :title="getTitle" show-ok-btn @ok="handleSubmit">
    <BasicForm @register="registerForm" />
  </BasicModal>
</template>
