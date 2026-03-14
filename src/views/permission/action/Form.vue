<script lang="ts" setup>
import { computed, reactive } from 'vue';

import { useMessage } from '@jnpf/hooks';
import { BasicForm, useForm } from '@jnpf/ui/form';
import { BasicModal, useModalInner } from '@jnpf/ui/modal';

import { create, getInfo, update } from '#/api/permission/action';
import { $t } from '#/locales';

interface State {
  dataForm: any;
}

const emit = defineEmits(['register', 'reload']);
const state = reactive<State>({
  dataForm: {
    id: '',
    fullName: '',
    enCode: '',
    type: '',
    enabledMark: 1,
    globalMark: null,
    organizeIdsTree: [],
    sortCode: 0,
    description: '',
  },
});
const [registerForm, { setFieldsValue, resetFields, validate }] = useForm({
  schemas: [
    {
      field: 'fullName',
      label: '动作名称',
      component: 'Input',
      componentProps: { maxlength: 50 },
      rules: [{ required: true, trigger: 'blur', message: '必填' }],
    },
    {
      field: 'enCode',
      label: '动作编码',
      component: 'Input',
      componentProps: { maxlength: 50 },
      rules: [{ required: true, trigger: 'blur', message: '必填' }],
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

const getTitle = computed(() => (state.dataForm.id ? $t('common.editText') : $t('common.addText')));

function init(data) {
  resetFields();
  state.dataForm.id = data.id;
  if (state.dataForm.id) {
    changeLoading(true);
    getInfo(state.dataForm.id).then((res) => {
      setFieldsValue(res.data);
      changeLoading(false);
    });
  }
}

async function handleSubmit() {
  const values = await validate();
  if (!values) return;
  changeOkLoading(true);
  const query = { ...state.dataForm, ...values };
  const formMethod = state.dataForm.id ? update : create;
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
  <BasicModal v-bind="$attrs" @register="registerModal" :title="getTitle" @ok="handleSubmit">
    <BasicForm @register="registerForm" />
  </BasicModal>
</template>
