<script lang="ts" setup>
import type { FormSchema } from '@jnpf/ui/form';

import { computed, ref, unref } from 'vue';

import { useMessage } from '@jnpf/hooks';
import { BasicForm, useForm } from '@jnpf/ui/form';
import { BasicPopup, usePopupInner } from '@jnpf/ui/popup';
import { formValidate } from '@jnpf/utils';

import { createUser, getUserInfo, updateUser } from '#/api/permission/user';
import { $t } from '#/locales';
import { useBaseStore } from '#/store';

const emit = defineEmits(['register', 'reload']);
const { createMessage } = useMessage();
const baseStore = useBaseStore();
const schemas: FormSchema[] = [
  {
    field: 'groupTitleField1',
    label: '',
    component: 'GroupTitle',
    componentProps: { content: '账户信息' },
    colProps: { sm: 24, span: 24 },
  },
  {
    field: 'account',
    label: '账户',
    component: 'Input',
    componentProps: { maxlength: 50 },
  },
  {
    field: 'realName',
    label: '姓名',
    component: 'Input',
    componentProps: { maxlength: 50 },
    rules: [
      { required: true, trigger: 'blur', message: '必填' },
      { validator: formValidate('fullName', '不能含有特殊符号'), trigger: 'blur' },
    ],
  },
  {
    field: 'gender',
    label: '性别',
    component: 'Select',
    componentProps: { fieldNames: { value: 'enCode' }, showSearch: true },
    rules: [{ required: true, trigger: 'blur', message: '必填' }],
  },
  {
    field: 'email',
    label: '电子邮箱',
    component: 'Input',
    componentProps: { maxlength: 50 },
  },
  {
    field: 'mobilePhone',
    label: '手机号码',
    component: 'Input',
    componentProps: { maxlength: 20 },
  },
  {
    field: 'ranks',
    label: '职级',
    component: 'Select',
    componentProps: { showSearch: true },
  },
  {
    field: 'sortCode',
    label: '排序',
    defaultValue: 0,
    component: 'InputNumber',
    componentProps: {
      min: 0,
      max: 999999,
    },
  },
  {
    field: 'enabledMark',
    label: '状态',
    defaultValue: 1,
    component: 'Select',
    componentProps: {
      options: [
        { fullName: '启用', id: 1 },
        { fullName: '锁定', id: 2 },
        { fullName: '禁用', id: 0 },
      ],
    },
  },
  {
    field: 'description',
    label: '说明',
    component: 'Textarea',
    colProps: { sm: 24, span: 24 },
    componentProps: { placeholder: '请输入', maxlength: 300 },
  },
  {
    field: 'groupTitleField2',
    label: '',
    component: 'GroupTitle',
    componentProps: { content: '个人资料' },
    colProps: { sm: 24, span: 24 },
  },
  {
    field: 'headIcon',
    label: '头像',
    component: 'UploadImgSingle',
    componentProps: { tipText: '上传头像', type: 'userAvatar' },
    colProps: { sm: 24, span: 24 },
  },
  {
    field: 'nation',
    label: '民族',
    component: 'Select',
    componentProps: { showSearch: true },
  },
  {
    field: 'nativePlace',
    label: '籍贯',
    component: 'Input',
    componentProps: { maxlength: 50 },
  },
  {
    field: 'certificatesType',
    label: '证件类型',
    component: 'Select',
    componentProps: { showSearch: true },
  },
  {
    field: 'entryDate',
    label: '入职时间',
    component: 'DatePicker',
  },
  {
    field: 'certificatesNumber',
    label: '证件号码',
    component: 'Input',
    componentProps: { maxlength: 50 },
  },
  {
    field: 'education',
    label: '文化程度',
    component: 'Select',
    componentProps: { showSearch: true },
  },
  {
    field: 'birthday',
    label: '出生年月',
    component: 'DatePicker',
  },
  {
    field: 'telePhone',
    label: '办公电话',
    component: 'Input',
    componentProps: { maxlength: 20 },
  },
  {
    field: 'landline',
    label: '办公座机',
    component: 'Input',
    componentProps: { maxlength: 50 },
  },
  {
    field: 'urgentContacts',
    label: '紧急联系',
    component: 'Input',
    componentProps: { maxlength: 50 },
  },
  {
    field: 'urgentTelePhone',
    label: '紧急电话',
    component: 'Input',
    componentProps: { maxlength: 50 },
  },
  {
    field: 'postalAddress',
    label: '通讯地址',
    component: 'Textarea',
    colProps: { sm: 24, span: 24 },
    componentProps: { placeholder: '请输入', maxlength: 300 },
  },
];
const [registerForm, { setFieldsValue, resetFields, validate, updateSchema }] = useForm({
  baseColProps: { sm: 12, xs: 24 },
  schemas,
});
const [registerPopup, { closePopup, changeLoading, changeOkLoading }] = usePopupInner(init);
const id = ref('');
const groupId = ref('');

const getTitle = computed(() => (unref(id) ? $t('common.editText') : $t('common.addText')));

function init(data) {
  changeLoading(true);
  resetFields();
  id.value = data.id;
  groupId.value = data.groupId;
  const accountRules: any[] = [{ required: true, trigger: 'blur', message: '必填' }];
  if (!unref(id)) {
    accountRules.push({ validator: formValidate('fullName', '不能含有特殊符号'), trigger: 'blur' });
  }
  updateSchema({
    field: 'account',
    componentProps: { readonly: !!unref(id) },
    rules: accountRules,
  });
  getOptions();
  if (id.value) {
    getUserInfo(id.value).then((res) => {
      setFieldsValue(res.data);
      changeLoading(false);
    });
  } else {
    changeLoading(false);
  }
}
async function getOptions() {
  const sexRes = await baseStore.getDictionaryData('sex');
  updateSchema({ field: 'gender', componentProps: { options: sexRes } });
  const nationRes = await baseStore.getDictionaryData('Nation');
  updateSchema({ field: 'nation', componentProps: { options: nationRes } });
  const educationRes = await baseStore.getDictionaryData('Education');
  updateSchema({ field: 'education', componentProps: { options: educationRes } });
  const certificateTypeRes = await baseStore.getDictionaryData('certificateType');
  updateSchema({ field: 'certificatesType', componentProps: { options: certificateTypeRes } });
  const rank = await baseStore.getDictionaryData('Rank');
  updateSchema({ field: 'ranks', componentProps: { options: rank } });
}
async function handleSubmit() {
  const values = await validate();
  if (!values) return;
  changeOkLoading(true);
  const query = {
    ...values,
    id: id.value,
    groupId: groupId.value,
  };
  const formMethod = id.value ? updateUser : createUser;
  formMethod(query)
    .then((res) => {
      createMessage.success(res.msg);
      changeOkLoading(false);
      closePopup();
      emit('reload');
    })
    .catch(() => {
      changeOkLoading(false);
    });
}
</script>
<template>
  <BasicPopup v-bind="$attrs" @register="registerPopup" :title="getTitle" show-ok-btn @ok="handleSubmit">
    <BasicForm @register="registerForm" class="!px-[30px]" />
  </BasicPopup>
</template>
