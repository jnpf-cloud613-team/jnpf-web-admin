<script lang="ts" setup>
import type { FormSchema } from '@jnpf/ui/form';

import { computed, reactive, toRefs } from 'vue';

import { useMessage } from '@jnpf/hooks';
import { BasicForm, useForm } from '@jnpf/ui/form';
import { BasicModal, useModalInner } from '@jnpf/ui/modal';
import { formValidate, openWindow } from '@jnpf/utils';

import { useClipboard } from '@vueuse/core';

import { create, getInfo, update } from '#/api/system/system';
import { $t } from '#/locales';
import { APP_BACKEND_PREFIX, APP_PREFIX, colorPredefine } from '#/utils/constants';

interface State {
  dataForm: any;
  id: string;
  backgroundColor: string;
  selfUrl: any;
}

const emit = defineEmits(['register', 'reload']);
const { copy } = useClipboard({ legacy: true });
const state = reactive<State>({
  dataForm: {},
  id: '',
  backgroundColor: '',
  selfUrl: '',
});
const { backgroundColor, selfUrl } = toRefs(state);
const schemas: FormSchema[] = [
  {
    field: 'fullName',
    label: '应用名称',
    component: 'Input',
    componentProps: { placeholder: '请输入', maxlength: 50 },
    rules: [{ required: true, trigger: 'blur', message: '必填' }],
  },
  {
    field: 'enCode',
    label: '应用编码',
    component: 'Input',
    componentProps: { placeholder: '请输入', maxlength: 50, onChange: getSelfUrl },
    rules: [{ validator: formValidate('userAccount', '应用编码只能由字母数字组成'), trigger: 'blur' }],
  },
  {
    field: 'icon',
    label: '应用图标',
    component: 'Input',
    slot: 'icon',
    componentProps: { placeholder: '请选择' },
    rules: [{ required: true, trigger: 'change', message: '必填' }],
  },
  {
    field: 'selfUrl',
    label: '应用URL',
    component: 'Input',
    slot: 'selfUrl',
    helpMessage: '仅支持PC端访问，APP端不支持。',
  },
  {
    field: 'sortCode',
    label: '排序',
    component: 'InputNumber',
    defaultValue: 0,
    componentProps: { min: '0', max: '999999', placeholder: '请输入' },
  },
];
const getTitle = computed(() => (state.id ? $t('common.editText') : $t('common.addText')));
const { createMessage } = useMessage();
const [registerForm, { setFieldsValue, validate, resetFields }] = useForm({ labelWidth: 80, schemas });
const [registerModal, { closeModal, changeLoading, changeOkLoading }] = useModalInner(init);

function init(data) {
  resetFields();
  state.id = data.id;
  state.backgroundColor = '#008cff';
  state.dataForm.workLogoIcon = undefined;
  state.selfUrl = '';
  if (state.id) {
    changeLoading(true);
    getInfo(state.id).then((res) => {
      state.dataForm = res.data;
      state.backgroundColor = res.data.backgroundColor;
      setFieldsValue(res.data);
      changeLoading(false);
    });
  }
}
function getSelfUrl(enCode) {
  if (!enCode) return (state.selfUrl = '');
  state.selfUrl = `${window.location.origin}/${APP_PREFIX + enCode}`;
}
function openUrl(url) {
  if (url) openWindow(url);
}
function handleCopy(text) {
  if (!text) return;
  copy(text);
  createMessage.success('复制成功');
}
async function handleSubmit() {
  const values = await validate();
  if (!values) return;
  changeOkLoading(true);
  const query = { ...values, id: state.id, backgroundColor: state.backgroundColor };
  const formMethod = state.id ? update : create;
  formMethod(query)
    .then((res) => {
      createMessage.success(res.msg);
      setTimeout(() => {
        if (res.data) openUrl(`${window.location.origin}/${APP_PREFIX + APP_BACKEND_PREFIX + res.data}/onlineDev/formDesign`);
      }, 500);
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
  <BasicModal v-bind="$attrs" @register="registerModal" :title="getTitle" show-ok-btn @ok="handleSubmit" destroy-on-close>
    <BasicForm @register="registerForm">
      <template #icon="{ model, field }">
        <a-row type="flex">
          <div class="mr-[10px] flex-1">
            <jnpf-icon-picker v-model:value="model[field]" placeholder="请选择" />
          </div>
          <a-form-item-rest>
            <jnpf-color-picker v-model:value="backgroundColor" size="small" :predefine="colorPredefine" />
          </a-form-item-rest>
        </a-row>
        <div class="app-icon-preview" :style="{ backgroundColor: backgroundColor || '#008cff' }" v-if="model[field]">
          <i :class="model[field]"></i>
        </div>
      </template>
      <template #selfUrl>
        <a-form-item-rest>
          <div class="flex">
            <div class="mr-[10px] flex-1">
              <a-input v-model:value="selfUrl" placeholder="请输入" readonly />
            </div>
            <div>
              <a-input-group compact>
                <a-button @click="openUrl(selfUrl)">打开</a-button>
                <a-button type="primary" @click="handleCopy(selfUrl)">复制</a-button>
              </a-input-group>
            </div>
          </div>
        </a-form-item-rest>
      </template>
    </BasicForm>
  </BasicModal>
</template>
