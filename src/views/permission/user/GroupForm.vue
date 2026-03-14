<script lang="ts" setup>
import { computed, reactive } from 'vue';

import { useMessage } from '@jnpf/hooks';
import { BasicForm, useForm } from '@jnpf/ui/form';
import { BasicModal, useModalInner } from '@jnpf/ui/modal';
import { formValidate } from '@jnpf/utils';

import { create, getInfo, update } from '#/api/permission/group';
import { $t } from '#/locales';
import { useOrganizeStore } from '#/store';

interface State {
  dataForm: any;
}

const emit = defineEmits(['register', 'reload']);
const state = reactive<State>({
  dataForm: {
    id: '',
    fullName: '',
    description: '',
  },
});
const organizeStore = useOrganizeStore();
const [registerForm, { setFieldsValue, resetFields, validate }] = useForm({
  schemas: [
    {
      field: 'fullName',
      label: '分组名称',
      component: 'Input',
      componentProps: { maxlength: 50 },
      rules: [{ required: true, trigger: 'blur', message: '必填' }],
    },
    {
      field: 'enCode',
      label: '分组编码',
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

const getTitle = computed(() => `${state.dataForm.id ? $t('common.editText') : $t('common.addText')}用户组`);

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
      organizeStore.$reset();
      closeModal();
      emit('reload');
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
