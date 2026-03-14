<script lang="ts" setup>
import { computed, reactive, ref, toRefs, unref } from 'vue';

import { useMessage } from '@jnpf/hooks';
import { BasicModal, useModalInner } from '@jnpf/ui/modal';

import { copyVersion, delVersion, getFlowInfo, getVersionList, saveFlow } from '#/api/workFlow/template';
import logoImg from '#/assets/images/jnpf.png';
import { ValidatePopover } from '#/components/CommonModal';
import { FlowProcess } from '#/components/FlowProcess';
import { $t } from '#/locales';

interface State {
  loading: boolean;
  btnLoading: boolean;
  releaseBtnLoading: boolean;
  dataForm: Recordable;
  errorList: any[];
  versionVisible: boolean;
  versionList: any[];
  currentVersion: any;
  key: number;
  activeStep: number;
  flowConfig: any;
  type: number;
}
interface ComType {
  destroyBpmn(): () => any;
  getData: () => any;
  handleSelectNode: (elementId) => any;
  setVisible: (data) => any;
}

const emit = defineEmits(['register', 'reload']);
const [registerModal, { closeModal, changeLoading }] = useModalInner(init);
const { createMessage } = useMessage();
const state = reactive<State>({
  loading: false,
  btnLoading: false,
  releaseBtnLoading: false,
  dataForm: {},
  errorList: [],
  versionVisible: false,
  versionList: [],
  currentVersion: {},
  key: Date.now(),
  activeStep: 0,
  flowConfig: {
    visibleType: 1, // 发起设置权限  1：公开  2：权限设置
  },
  type: 0,
});
const processRef = ref<Nullable<ComType>>(null);
const validatePopoverRef = ref<Nullable<ComType>>(null);
const { loading, btnLoading, releaseBtnLoading, dataForm, errorList, versionVisible, versionList, currentVersion, activeStep, flowConfig } = toRefs(state);

const launchPermissionOptions = [
  { fullName: '公开', id: 1 },
  { fullName: '权限设置', id: 2 },
];

const getBindValue = computed(() => ({
  flowInfo: state.dataForm,
  flowState: state.currentVersion.state,
  versionList: state.versionList,
  type: state.dataForm.type || 0,
  key: state.key,
}));

function init(data) {
  state.activeStep = 0;
  state.loading = true;
  unref(validatePopoverRef)?.setVisible(false);
  state.errorList = [];
  changeLoading(true);
  state.dataForm.id = data.id || '';
  state.dataForm.fullName = data.fullName || '';
  state.type = data.type;
  initData();
}
function initData(update = true) {
  getVersionList(state.dataForm.id)
    .then((res) => {
      state.versionList = res.data || [];
      if (!update) return;
      state.currentVersion = state.versionList[0];
      state.key = Date.now();
      initFlowData();
    })
    .catch(() => {
      state.loading = false;
      changeLoading(false);
    });
}
function initFlowData() {
  state.errorList = [];
  getFlowInfo(state.currentVersion.id)
    .then((res) => {
      state.dataForm = { ...state.dataForm, ...res.data };
      state.flowConfig = state.dataForm.flowConfig ? JSON.parse(state.dataForm.flowConfig) : { visibleType: 1 };
      state.loading = false;
      changeLoading(false);
      state.key = Date.now();
    })
    .catch(() => {
      state.loading = false;
      changeLoading(false);
    });
}
async function handleSubmit(isRelease = 0) {
  unref(validatePopoverRef)?.setVisible(false);
  // 流程校验
  const res = (await (unref(processRef) as ComType)?.getData()) || [];
  state.errorList = res.errorList || [];
  if (state.errorList.length) {
    setTimeout(() => {
      unref(validatePopoverRef)?.setVisible(true);
    }, 10);
    return;
  }
  handleRequest({ ...res.data, type: isRelease });
}
function handleRequest(data) {
  const loading = data?.type == 1 ? 'releaseBtnLoading' : 'btnLoading';
  state[loading] = true;
  const query = {
    ...data,
    id: state.dataForm.id,
    flowId: state.currentVersion.id,
    flowConfig: state.flowConfig ? JSON.stringify(state.flowConfig) : null,
  };
  state.dataForm = { ...state.dataForm, ...query, type: state.dataForm.type };
  saveFlow(query)
    .then((res) => {
      createMessage.success(res.msg);
      state.releaseBtnLoading = false;
      state.btnLoading = false;
      if (data?.type !== 1) return;
      state.currentVersion.state = 1;
      state.key = Date.now();
      initData(false);
      emit('reload');
    })
    .catch(() => {
      state.releaseBtnLoading = false;
      state.btnLoading = false;
    });
}
function getVersionColor(state) {
  return state == 0 ? 'rgba(247,171,51,0.9)' : state == 1 ? 'rgba(75, 222, 0, 0.9)' : 'rgba(152,158,178,0.9)';
}
function getVersionState(state) {
  return state == 0 ? '设计中' : state == 1 ? '启用中' : '已归档';
}
function handleAddVersion() {
  copyVersion(state.currentVersion.id).then((res) => {
    const currentId = res.data;
    getVersionList(state.dataForm.id).then((res) => {
      state.versionList = res.data || [];
      if (currentId) {
        const list = state.versionList.filter((o) => o.id == currentId);
        state.currentVersion = list.length ? list[0] : state.versionList[0];
        initFlowData();
      }
    });
  });
}
function handleChangeVersion(item) {
  if (state.currentVersion.id == item.id) return;
  state.versionVisible = false;
  state.currentVersion = item;
  initFlowData();
}
function handleDelVersion(id) {
  delVersion(id).then((res) => {
    createMessage.success(res.msg);
    initData(state.currentVersion.id === id);
  });
}
function handleSelectNode(elementId) {
  state.activeStep = 0;
  (unref(processRef) as ComType).handleSelectNode(elementId);
}
function handleClose() {
  (unref(processRef) as ComType).destroyBpmn();
  closeModal();
}
</script>
<template>
  <BasicModal
    v-bind="$attrs"
    @register="registerModal"
    default-fullscreen
    :footer="null"
    :closable="false"
    :keyboard="false"
    class="jnpf-full-modal full-modal designer-modal process-designer-modal">
    <template #title>
      <div class="jnpf-full-modal-header">
        <div class="header-title">
          <img :src="logoImg" class="header-logo" />
          <a-tooltip :title="dataForm?.fullName">
            <p class="header-txt">· {{ dataForm?.fullName }}</p>
          </a-tooltip>
          <a-popover
            v-model:open="versionVisible"
            trigger="click"
            placement="bottom"
            overlay-class-name="jnpf-version-popover"
            arrow-point-at-center
            destroy-tooltip-on-hide
            v-if="currentVersion?.id">
            <template #content>
              <div class="w-[250px]">
                <div class="version-list">
                  <div v-for="item in versionList" :key="item.id" class="version-item" @click="handleChangeVersion(item)">
                    <span class="version-badge" :style="{ background: getVersionColor(item.state) }"></span>
                    <span class="version-name">{{ item.fullName }}</span>
                    <span class="version-state" :style="{ background: getVersionColor(item.state) }">{{ getVersionState(item.state) }}</span>
                    <div class="version-delete">
                      <i class="icon-ym icon-ym-app-delete" @click.stop="handleDelVersion(item.id)" v-if="!item.state && versionList.length > 1"></i>
                    </div>
                  </div>
                </div>
                <div class="add-btn" @click="handleAddVersion">
                  <a-button type="link" pre-icon="icon-ym icon-ym-btn-add">新增流程版本</a-button>
                </div>
              </div>
            </template>
            <a-button type="text" class="current-version">
              <span class="version-badge" :style="{ background: getVersionColor(currentVersion.state) }"></span>{{ currentVersion?.fullName }}
              <i class="icon-ym icon-ym-unfold font ml-[5px] text-[10px]"></i>
            </a-button>
          </a-popover>
        </div>
        <a-steps v-model:current="activeStep" type="navigation" size="small" class="header-steps tab-steps" v-if="!loading && dataForm.type != 2">
          <a-step title="流程建模" />
          <a-step title="流程设置" />
        </a-steps>
        <a-space class="options" :size="10">
          <ValidatePopover ref="validatePopoverRef" :error-list="errorList" @select="handleSelectNode" />
          <a-button type="primary" shape="round" @click="handleSubmit(1)" :loading="releaseBtnLoading" :disabled="btnLoading" v-if="currentVersion?.state != 1">
            {{ currentVersion.state == 2 ? '启用' : '发布' }}
          </a-button>
          <a-button v-if="currentVersion.state == 0" type="primary" shape="round" @click="handleSubmit()" :loading="btnLoading" :disabled="releaseBtnLoading">
            {{ $t('common.saveText') }}
          </a-button>
          <a-button shape="round" @click="handleClose()">{{ $t('common.closeText') }}</a-button>
        </a-space>
      </div>
    </template>
    <FlowProcess
      class="flow-process"
      ref="processRef"
      v-bind="getBindValue"
      v-if="!loading && dataForm?.id"
      v-show="!activeStep"
      @add-version="handleAddVersion" />
    <a-row type="flex" justify="center" align="middle" class="h-full" v-show="activeStep == 1">
      <a-col :span="12" :xxl="10" class="configuration-contain">
        <div class="title">发布范围</div>
        <a-alert message="设置流程发起人范围" type="warning" show-icon />
        <jnpf-radio class="mt-[15px]" v-model:value="flowConfig.visibleType" :options="launchPermissionOptions" />
      </a-col>
    </a-row>
  </BasicModal>
</template>
<style lang="scss" scoped>
.configuration-contain {
  height: 100%;
  padding: 20px;
  overflow-y: auto;
  background-color: var(--component-background);
  border-radius: 8px;

  .title {
    margin-bottom: 10px;
    font-weight: 600;
  }
}

.process-designer-modal {
  .header-title {
    display: flex;
    align-items: center;
  }

  .flow-process {
    &::before {
      position: absolute;
      top: 0;
      left: 0;
      z-index: 0;
      width: 100%;
      height: 100%;
      content: '';
      background: url('@/assets/images/bg-dot.png') repeat 100% 100%;
    }
  }
}
</style>
<style lang="scss">
.error-contain {
  .ant-popover-arrow::before {
    background: #fdd5d5 !important;
  }
}
</style>
