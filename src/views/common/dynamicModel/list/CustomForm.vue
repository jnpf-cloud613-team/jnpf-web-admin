<script lang="ts" setup>
import { computed, nextTick, reactive, ref, toRefs, unref } from 'vue';

import { useMessage } from '@jnpf/hooks';
import { BasicDrawer, useDrawer } from '@jnpf/ui/drawer';
import { BasicModal, useModal } from '@jnpf/ui/modal';
import { BasicPopup, usePopup } from '@jnpf/ui/popup';
import { createAsyncComponent, getDateTimeUnit } from '@jnpf/utils';

import { useUserStore } from '@vben/stores';

import dayjs from 'dayjs';

import { createModel, getConfigDataByMenuId, getModelInfo } from '#/api/onlineDev/visualDev';
import { getDataInterfaceRes } from '#/api/systemData/dataInterface';
import { $t } from '#/locales';
import { getParamList } from '#/utils/jnpf';

interface State {
  formConf: any;
  formData: any;
  config: any;
  loading: boolean;
  key: number;
  dataForm: any;
  formOperates: any[];
}

const emit = defineEmits(['reload']);
const { createMessage } = useMessage();
const userStore = useUserStore();
const [registerPopup, { openPopup, setPopupProps }] = usePopup();
const [registerModal, { openModal, setModalProps }] = useModal();
const [registerDrawer, { openDrawer, setDrawerProps }] = useDrawer();
const parserRef = ref<any>(null);
const state = reactive<State>({
  formConf: {},
  formData: {},
  config: {},
  loading: false,
  key: Date.now(),
  dataForm: {
    id: '',
    data: '',
  },
  formOperates: [],
});
const { config, formConf, key, loading } = toRefs(state);
const Parser = createAsyncComponent(() => import('#/components/FormGenerator/src/components/Parser.vue'));

const getOkText = computed(() => {
  const text = state.formConf.confirmButtonTextI18nCode
    ? $t(state.formConf.confirmButtonTextI18nCode, state.formConf.confirmButtonText)
    : state.formConf.confirmButtonText;
  return text || $t('common.okText');
});

defineExpose({ init });

function fillFormData(form, data) {
  const userInfo = userStore.getUserInfo;
  const currDate = new Date();
  const loop = (list, parent?) => {
    for (const item of list) {
      if (item.__vModel__) {
        if (item.__config__.defaultCurrent) {
          if (item.__config__.jnpfKey === 'datePicker') {
            item.__config__.defaultValue = dayjs(currDate).startOf(getDateTimeUnit(item.format)).valueOf();
          }
          if (item.__config__.jnpfKey === 'timePicker') {
            item.__config__.defaultValue = dayjs(currDate).format(item.format || 'HH:mm:ss');
          }
          if (item.__config__.jnpfKey === 'organizeSelect' && userInfo?.organizeIds?.length) {
            item.__config__.defaultValue = item.multiple ? userInfo.organizeIds : userInfo.organizeId;
          }
          if (item.__config__.jnpfKey === 'userSelect' && userInfo?.userId) {
            item.__config__.defaultValue = item.multiple ? [userInfo.userId] : userInfo.userId;
          }
          if (item.__config__.jnpfKey === 'usersSelect' && userInfo?.userId) {
            item.__config__.defaultValue = [`${userInfo.userId}--user`];
          }
          if (item.__config__.jnpfKey === 'posSelect' && userInfo?.positionIds?.length) {
            item.__config__.defaultValue = item.multiple ? userInfo.positionIds : userInfo.positionId;
          }
          if (item.__config__.jnpfKey === 'sign' && userInfo?.signImg) {
            item.__config__.defaultValue = userInfo.signImg;
          }
        }
        const val = Object.prototype.hasOwnProperty.call(data, item.__vModel__) ? data[item.__vModel__] : item.__config__.defaultValue;
        item.__config__.defaultValue = val;
        if (!state.config.isPreview && state.config.useFormPermission) {
          const id = item.__config__.isSubTable ? `${parent.__vModel__}-${item.__vModel__}` : item.__vModel__;
          let noShow = true;
          if (state.formOperates && state.formOperates.length) {
            noShow = !state.formOperates.some((o) => o.enCode === id);
          }
          noShow = item.__config__.noShow ? item.__config__.noShow : noShow;
          item.__config__.noShow = noShow;
        }
      }
      if (item.__config__ && item.__config__.children && Array.isArray(item.__config__.children)) {
        loop(item.__config__.children, item);
      }
    }
  };
  loop(form.fields);
  form.formData = data;
}
function init(data) {
  state.config = data;
  state.formData = {};
  openForm();
  nextTick(() => {
    setTimeout(() => {
      if (state.config.menuId) initData();
    }, 0);
  });
}
function initData() {
  changeLoading(true);
  state.loading = true;
  getConfigDataByMenuId({ menuId: state.config.menuId })
    .then((res) => {
      if (res.code !== 200 || !res.data) return createMessage.error(res.msg || '请求出错，请重试');
      if (!res.data.formData) return;
      state.config.modelId = res.data.id;
      state.formConf = JSON.parse(res.data.formData);
      if (state.config.webType == '4' || !state.config.record.id) return setFormValue(state.config.record);
      getInfo();
    })
    .catch((error) => {
      changeLoading(false);
      error?.message && createMessage.warning(error.message);
    });
}
function getInfo() {
  getModelInfo(state.config.recordModelId, state.config.record.id).then((res) => {
    if (!res.data || !res.data.data) return;
    const formData = JSON.parse(res.data.data);
    setFormValue({ ...formData, id: state.config.record.id });
  });
}
function setFormValue(formData) {
  if (state.config.formOptions.length) {
    for (const [key, value] of Object.entries(formData)) {
      for (let i = 0; i < state.config.formOptions.length; i++) {
        const e = state.config.formOptions[i];
        if (e.currentField == '@formId') state.formData[e.field] = formData[state.config.rowKey || 'id'];
        if (e.currentField == key) state.formData[e.field] = value;
      }
    }
  }
  fillFormData(state.formConf, state.formData);
  nextTick(() => {
    state.loading = false;
    state.key = Date.now();
    changeLoading(false);
  });
}
function submitForm(data, callback) {
  if (!data) return;
  setFormProps({ confirmLoading: true });
  if (state.config.customBtn) {
    const query = { paramList: getParamList(state.config.templateJson, { ...data, id: state.config.record.id }) || [] };
    getDataInterfaceRes(state.config.interfaceId, query)
      .then((res) => {
        createMessage.success(res.msg);
        if (callback && typeof callback === 'function') callback();
        setFormProps({ confirmLoading: false });
        setFormProps({ open: false });
        if (state.config?.isRefresh) emit('reload');
      })
      .catch(() => {
        setFormProps({ confirmLoading: false });
      });
  } else {
    const formData = { ...state.formData, ...data };
    state.dataForm.data = JSON.stringify(formData);
    createModel(state.config.modelId, state.dataForm)
      .then((res) => {
        createMessage.success(res.msg);
        if (callback && typeof callback === 'function') callback();
        setFormProps({ confirmLoading: false });
        setFormProps({ open: false });
        if (state.config?.isRefresh) emit('reload');
      })
      .catch(() => {
        setFormProps({ confirmLoading: false });
      });
  }
}
function handleSubmit() {
  if (state.config.isPreview) return createMessage.warning('功能预览不支持数据保存');
  getParser().handleSubmit();
}
function getParser() {
  const parser = unref(parserRef);
  if (!parser) throw new Error('parser is null!');
  return parser;
}
function openForm() {
  if (state.config.popupType === 'fullScreen') return openPopup();
  if (state.config.popupType === 'drawer') return openDrawer();
  openModal();
}
function setFormProps(data) {
  if (state.config.popupType === 'fullScreen') return setPopupProps(data);
  if (state.config.popupType === 'drawer') return setDrawerProps(data);
  setModalProps(data);
}
function changeLoading(loading) {
  setFormProps({ loading });
}
</script>
<template>
  <BasicPopup v-bind="$attrs" @register="registerPopup" :title="config.popupTitle" show-ok-btn :ok-text="getOkText" destroy-on-close @ok="handleSubmit()">
    <div class="p-[10px]" :style="{ margin: '0 auto', width: config.popupWidth || '100%' }">
      <Parser ref="parserRef" :form-conf="formConf" @submit="submitForm" :key="key" v-if="!loading" />
    </div>
  </BasicPopup>
  <BasicModal
    v-bind="$attrs"
    @register="registerModal"
    :title="config.popupTitle"
    :width="config.popupWidth"
    :min-height="100"
    :ok-text="getOkText"
    @ok="handleSubmit()">
    <Parser ref="parserRef" :form-conf="formConf" @submit="submitForm" :key="key" v-if="!loading" />
  </BasicModal>
  <BasicDrawer
    v-bind="$attrs"
    @register="registerDrawer"
    :title="config.popupTitle"
    :width="config.popupWidth"
    show-footer
    :ok-text="getOkText"
    @ok="handleSubmit()">
    <div class="p-[10px]">
      <Parser ref="parserRef" :form-conf="formConf" @submit="submitForm" :key="key" v-if="!loading" />
    </div>
  </BasicDrawer>
</template>
