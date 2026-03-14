<script lang="ts" setup>
import type { FormSchema } from '@jnpf/ui/form';

import { computed, reactive } from 'vue';

import { useMessage } from '@jnpf/hooks';
import { BasicForm, useForm } from '@jnpf/ui/form';
import { BasicModal, useModalInner } from '@jnpf/ui/modal';

import { create, getInfo, update } from '#/api/system/signature';
import { $t } from '#/locales';

interface State {
  dataForm: any;
  id: string;
}

const emit = defineEmits(['register', 'reload']);
const state = reactive<State>({
  dataForm: {},
  id: '',
});
const schemas: FormSchema[] = [
  {
    field: 'fullName',
    label: '名称',
    component: 'Input',
    componentProps: { placeholder: '请输入', maxlength: 50 },
    rules: [{ required: true, trigger: 'blur', message: '必填' }],
  },
  {
    field: 'enCode',
    label: '编码',
    component: 'Input',
    componentProps: { placeholder: '请输入', maxlength: 50 },
    rules: [{ required: true, trigger: 'blur', message: '必填' }],
  },
  {
    field: 'userIds',
    label: '授权人',
    component: 'UserSelect',
    componentProps: { multiple: true },
    rules: [{ required: true, trigger: 'change', message: '必填', type: 'array' }],
  },
  {
    field: 'icon',
    label: '签章',
    component: 'UploadImgSingle',
    componentProps: { type: 'signature', tipText: '电子签章' },
    rules: [{ required: true, trigger: 'change', message: '必填' }],
  },
];
const getTitle = computed(() => (state.id ? $t('common.editText') : $t('common.addText')));
const { createMessage } = useMessage();
const [registerForm, { setFieldsValue, validate, resetFields }] = useForm({ labelWidth: 80, schemas });
const [registerModal, { closeModal, changeLoading, changeOkLoading }] = useModalInner(init);

function init(data) {
  resetFields();
  state.id = data.id;
  if (state.id) {
    changeLoading(true);
    getInfo(state.id).then((res) => {
      const data = res.data;
      state.dataForm = data;
      setFieldsValue(data);
      changeLoading(false);
    });
  }
}
async function handleSubmit() {
  const values = await validate();
  if (!values) return;
  changeOkLoading(true);
  const query = { ...values, id: state.id };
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
