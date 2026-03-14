<script lang="ts" setup>
import { computed, reactive } from 'vue';

import { useMessage } from '@jnpf/hooks';
import { BasicForm, useForm } from '@jnpf/ui/form';
import { BasicModal, useModalInner } from '@jnpf/ui/modal';
import { formValidate } from '@jnpf/utils';

import { create, getInfo, update } from '#/api/permission/identity';
import { $t } from '#/locales';

interface State {
  id: string;
}

const emit = defineEmits(['register', 'reload']);
const state = reactive<State>({
  id: '',
});
const [registerForm, { setFieldsValue, resetFields, validate }] = useForm({
  schemas: [
    {
      field: 'fullName',
      label: '身份名称',
      component: 'Input',
      componentProps: { maxlength: 50 },
      rules: [{ required: true, trigger: 'blur', message: '必填' }],
    },
    {
      field: 'enCode',
      label: '身份编码',
      component: 'Input',
      componentProps: { maxlength: 50 },
      rules: [{ validator: formValidate('enCode', '只能输入英文、数字和小数点且小数点不能放在首尾'), trigger: 'blur' }],
    },
    {
      field: 'sortCode',
      label: '排序',
      defaultValue: 0,
      component: 'InputNumber',
      componentProps: { min: 0, max: 999999 },
    },
    {
      field: 'description',
      label: '说明',
      component: 'Textarea',
      componentProps: { placeholder: '请输入' },
    },
  ],
});
const [registerModal, { closeModal, changeLoading, changeOkLoading }] = useModalInner(init);
const { createMessage } = useMessage();

const getTitle = computed(() => (state.id ? $t('common.editText') : $t('common.addText')));

function init(data) {
  resetFields();
  state.id = data.id;
  if (state.id) {
    changeLoading(true);
    getInfo(state.id)
      .then((res) => {
        setFieldsValue({ ...res.data });
        changeLoading(false);
      })
      .catch(() => {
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
    id: state.id,
  };
  const formMethod = state.id ? update : create;
  formMethod(query)
    .then((res) => {
      createMessage.success(res.msg);
      changeOkLoading(false);
      closeModal();
      setTimeout(() => {
        emit('reload');
      }, 300);
    })
    .catch(() => {
      changeOkLoading(false);
    });
}
</script>
<template>
  <BasicModal v-bind="$attrs" @register="registerModal" :title="getTitle" @ok="handleSubmit" destroy-on-close>
    <BasicForm @register="registerForm" />
  </BasicModal>
</template>
