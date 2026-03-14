<script lang="ts" setup>
import { ref } from 'vue';

import { useMessage } from '@jnpf/hooks';
import { BasicForm, useForm } from '@jnpf/ui/form';
import { BasicModal, useModalInner } from '@jnpf/ui/modal';
import { encryptByMd5 } from '@jnpf/utils';

import { resetUserPassword } from '#/api/permission/user';

defineEmits(['register']);
const [registerForm, { setFieldsValue, getFieldsValue, resetFields, validate }] = useForm({
  labelWidth: 90,
  schemas: [
    {
      field: 'account',
      label: '账户',
      component: 'Input',
      componentProps: {
        readonly: true,
      },
    },
    {
      field: 'userPassword',
      label: '新密码',
      component: 'Input',
      componentProps: {
        type: 'password',
      },
      rules: [
        {
          required: true,
          trigger: 'blur',
          validator: (_rule, val) => {
            if (!val) return Promise.reject(new Error('请输入新密码'));
            if (getFieldsValue().validatePassword !== '') validate(['validatePassword']);
            return Promise.resolve();
          },
        },
      ],
    },
    {
      field: 'validatePassword',
      label: '确认新密码',
      component: 'Input',
      componentProps: {
        type: 'password',
      },
      rules: [
        {
          required: true,
          trigger: 'blur',
          validator: async (_rule, val) => {
            if (!val) throw new Error('请再次输入新密码');
            if (val !== getFieldsValue().userPassword) throw new Error('两次输入密码不一致');
          },
        },
      ],
    },
  ],
});
const [registerModal, { changeOkLoading, closeModal }] = useModalInner(init);
const id = ref('');
const { createMessage } = useMessage();

function init(data) {
  resetFields();
  id.value = data.id;
  setFieldsValue(data);
}

async function handleSubmit() {
  const values = await validate();
  if (!values) return;
  changeOkLoading(true);
  const query = {
    id: id.value,
    userPassword: encryptByMd5(values.userPassword),
    validatePassword: encryptByMd5(values.validatePassword),
  };
  resetUserPassword(query)
    .then((res) => {
      createMessage.success(res.msg);
      changeOkLoading(false);
      closeModal();
    })
    .catch(() => {
      changeOkLoading(false);
    });
}
</script>
<template>
  <BasicModal v-bind="$attrs" @register="registerModal" title="重置密码" @ok="handleSubmit">
    <BasicForm @register="registerForm" />
  </BasicModal>
</template>
