<script lang="ts" setup>
import type { FormSchema } from '@jnpf/ui/form';

import { reactive } from 'vue';

import { useMessage } from '@jnpf/hooks';
import { BasicForm, useForm } from '@jnpf/ui/form';
import { BasicModal, useModalInner } from '@jnpf/ui/modal';

import { LoadingOutlined } from '@ant-design/icons-vue';

import { checkMail, getConfigInfo, saveConfig } from '#/api/extend/email';

interface State {
  testLoading: boolean;
}

defineEmits(['register']);
const state = reactive<State>({
  testLoading: false,
});
const schemas: FormSchema[] = [
  {
    field: 'pop3Host',
    label: 'POP3服务',
    component: 'Input',
    componentProps: { placeholder: '请输入' },
    rules: [{ required: true, trigger: 'blur', message: '必填' }],
  },
  {
    field: 'pop3Port',
    label: 'POP3端口',
    component: 'InputNumber',
    componentProps: { min: 0, max: 999999 },
    rules: [{ required: true, trigger: 'blur', message: '必填' }],
  },
  {
    field: 'smtpHost',
    label: 'SMTP服务',
    component: 'Input',
    componentProps: { placeholder: '请输入' },
    rules: [{ required: true, trigger: 'blur', message: '必填' }],
  },
  {
    field: 'smtpPort',
    label: 'SMTP端口',
    component: 'InputNumber',
    componentProps: { min: 0, max: 999999 },
    rules: [{ required: true, trigger: 'blur', message: '必填' }],
  },
  {
    field: 'senderName',
    label: '显示名称',
    component: 'Input',
    componentProps: { placeholder: '请输入' },
    rules: [{ required: true, trigger: 'blur', message: '必填' }],
  },
  {
    field: 'account',
    label: '邮箱地址',
    component: 'Input',
    componentProps: { placeholder: '请输入' },
    rules: [{ required: true, trigger: 'blur', message: '必填' }],
  },
  {
    field: 'password',
    label: '邮箱密码',
    component: 'InputSearch',
    slot: 'password',
    rules: [{ required: true, trigger: 'blur', message: '必填' }],
  },
  {
    field: 'emailSsl',
    label: 'SSL登录',
    component: 'Switch',
    defaultValue: 0,
  },
];
const { createMessage } = useMessage();
const [registerForm, { setFieldsValue, validate, resetFields, clearValidate }] = useForm({ labelWidth: 80, schemas });
const [registerModal, { closeModal, changeLoading, changeOkLoading }] = useModalInner(init);

function init() {
  state.testLoading = false;
  resetFields();
  changeLoading(true);
  getConfigInfo().then((res) => {
    setFieldsValue(res.data);
    clearValidate();
    changeLoading(false);
  });
}
async function test() {
  const values = await validate();
  if (!values) return;
  state.testLoading = true;
  checkMail(values)
    .then((res) => {
      createMessage.success(res.msg);
      state.testLoading = false;
    })
    .catch(() => {
      state.testLoading = false;
    });
}
async function handleSubmit() {
  const values = await validate();
  if (!values) return;
  changeOkLoading(true);
  saveConfig(values)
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
  <BasicModal v-bind="$attrs" @register="registerModal" title="邮箱配置" show-ok-btn @ok="handleSubmit" destroy-on-close>
    <BasicForm @register="registerForm">
      <template #password="{ model, field }">
        <a-input v-model:value="model[field]" allow-clear placeholder="邮箱密码">
          <template #addonAfter>
            <LoadingOutlined class="mr-[5px]" v-if="state.testLoading" />
            <span class="cursor-pointer" disabled @click="test()">连接测试</span>
          </template>
        </a-input>
      </template>
    </BasicForm>
  </BasicModal>
</template>
