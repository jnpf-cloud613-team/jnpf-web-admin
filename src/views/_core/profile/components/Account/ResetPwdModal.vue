<script lang="ts" setup>
import type { FormInstance } from 'ant-design-vue';

import { computed, reactive, ref, toRefs, unref } from 'vue';

import { useGlobSetting, useMessage } from '@jnpf/hooks';
import { BasicModal, useModalInner } from '@jnpf/ui/modal';
import { encryptByMd5 } from '@jnpf/utils';

import { useAccessStore } from '@vben/stores';

import { updatePassword } from '#/api/permission/userSetting';
import { useAuthStore, useBaseStore } from '#/store';

interface State {
  dataForm: any;
  codeImg: string;
  timestamp: number;
  dataRule: any;
}

const validatePass = (_rule, value) => {
  // 是否包含数字
  const containsNumbers = /\d+/;
  // 是否包含小写字符
  const includeLowercaseLetters = /[a-z]+/;
  // 是否包含大写字符
  const includeUppercaseLetters = /[A-Z]+/;
  // 是否包含字符
  const containsCharacters = /\W/;
  // 是否包含下划线
  const includeUnderline = /_/;
  if (!value) return Promise.reject(new Error('新密码不能为空'));
  if (unref(getSysConfig)?.passwordStrengthLimit) {
    if (unref(getSysConfig)?.passwordLengthMin && value.length < unref(getSysConfig)?.passwordLengthMinNumber)
      return Promise.reject(new Error(`新密码长度不能小于${unref(getSysConfig)?.passwordLengthMinNumber}位`));
    if (unref(getSysConfig)?.containsNumbers && !containsNumbers.test(value)) return Promise.reject(new Error('新密码必须包含数字'));
    if (unref(getSysConfig)?.includeLowercaseLetters && !includeLowercaseLetters.test(value)) return Promise.reject(new Error('新密码必须包含小写字母'));
    if (unref(getSysConfig)?.includeUppercaseLetters && !includeUppercaseLetters.test(value)) return Promise.reject(new Error('新密码必须包含大写字母'));
    if (unref(getSysConfig)?.containsCharacters && !containsCharacters.test(value) && !includeUnderline.test(value))
      return Promise.reject(new Error('新密码必须包含字符'));
    return Promise.resolve();
  } else {
    return Promise.resolve();
  }
};
const validatePass2 = (_rule, value) => {
  if (!value) return Promise.resolve();
  return value === state.dataForm.password ? Promise.resolve() : Promise.reject(new Error('两次密码输入不一致'));
};

const state = reactive<State>({
  dataForm: {
    oldPassword: '',
    password: '',
    password2: '',
    code: '',
  },
  codeImg: '',
  timestamp: 0,
  dataRule: {
    oldPassword: [{ required: true, message: '旧密码不能为空', trigger: 'blur' }],
    password: [{ required: true, validator: validatePass, trigger: 'blur' }],
    password2: [
      { required: true, message: '重复密码不能为空', trigger: 'blur' },
      { validator: validatePass2, trigger: 'blur' },
    ],
    code: [{ required: true, message: '验证码不能为空', trigger: 'blur' }],
  },
});
const { dataForm, codeImg, dataRule } = toRefs(state);
const [registerModal, { changeOkLoading }] = useModalInner(init);
const formElRef = ref<FormInstance>();
const { createMessage } = useMessage();
const globSetting = useGlobSetting();
const accessStore = useAccessStore();
const authStore = useAuthStore();
const baseStore = useBaseStore();
const apiUrl = ref(globSetting.apiURL);

const getSysConfig: any = computed(() => baseStore.getSysConfig);

function init() {
  initCodeImg();
  formElRef.value?.resetFields();
}
function initCodeImg() {
  state.timestamp = Math.random();
  state.codeImg = `/api/file/ImageCode/${state.timestamp}`;
}
async function handleSubmit() {
  try {
    const values = await formElRef.value?.validate();
    if (!values) return;
    changeOkLoading(true);
    const query = {
      oldPassword: encryptByMd5(state.dataForm.oldPassword),
      password: encryptByMd5(state.dataForm.password),
      code: state.dataForm.code,
      timestamp: state.timestamp,
    };
    updatePassword(query)
      .then((res) => {
        createMessage.success(res.msg).then(() => {
          changeOkLoading(false);
          accessStore.setAccessToken(null);
          authStore.logout(false);
        });
      })
      .catch(() => {
        initCodeImg();
        changeOkLoading(false);
      });
  } catch {}
}
</script>
<template>
  <BasicModal v-bind="$attrs" @register="registerModal" title="修改密码" @ok="handleSubmit">
    <a-form :colon="false" :label-col="{ style: { width: '80px' } }" :model="dataForm" :rules="dataRule" ref="formElRef">
      <a-form-item label="旧密码" name="oldPassword">
        <a-input-password v-model:value="dataForm.oldPassword" placeholder="请输入" />
      </a-form-item>
      <a-form-item label="新密码" name="password">
        <a-input-password v-model:value="dataForm.password" placeholder="请输入" />
      </a-form-item>
      <a-form-item label="重复密码" name="password2">
        <a-input-password v-model:value="dataForm.password2" placeholder="请输入" />
      </a-form-item>
      <a-form-item label="验证码" name="code">
        <a-row>
          <a-col :span="17">
            <a-input v-model:value="dataForm.code" placeholder="请输入" />
          </a-col>
          <a-col :span="6" :offset="1" class="h-[32px]">
            <img alt="点击切换验证码" title="点击切换验证码" :src="apiUrl + codeImg" @click="initCodeImg" class="cursor-pointer" />
          </a-col>
        </a-row>
      </a-form-item>
    </a-form>
  </BasicModal>
</template>
