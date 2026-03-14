<script lang="ts" setup>
import { reactive, ref } from 'vue';

import { useGo } from '@jnpf/hooks';
import { BasicModal, useModal, useModalInner } from '@jnpf/ui/modal';

interface State {
  type: string;
  id: string;
  fullName: string;
  previewType: number;
  isRelease: number;
}

const emit = defineEmits(['register', 'previewPc']);
const [registerModal, { closeModal }] = useModalInner(init);
const [registerQrModal, { openModal: openQrModal }] = useModal();
const go = useGo();
const qrCodeText = ref('');
const state = reactive<State>({
  type: '',
  id: '',
  fullName: '',
  previewType: 0,
  isRelease: 0,
});

function init(data) {
  state.type = data.type || '';
  state.id = data.id;
  state.fullName = data.fullName || '';
  state.isRelease = data.isRelease || 0;
  state.previewType = 0;
}
function previewPc() {
  closeModal();
  if (state.type === 'webDesign') {
    if (!state.id) return;
    go(`/previewModel?isPreview=1&id=${state.id}&previewType=${state.previewType}`);
    return;
  }
  setTimeout(() => {
    emit('previewPc', { id: state.id, previewType: state.previewType });
  }, 300);
}
function previewApp() {
  const data: any = {
    t: state.type === 'flow' ? 'WFP' : state.type === 'webDesign' ? 'ADP' : state.type,
    id: state.id,
  };
  if (state.type === 'report') data.fullName = state.fullName;
  if (state.type == 'webDesign' || state.type === 'flow') data.previewType = state.previewType;
  qrCodeText.value = JSON.stringify(data);
  closeModal();
  openQrModal(true);
}
</script>
<template>
  <BasicModal v-bind="$attrs" @register="registerModal" title="预览" :footer="null" :width="600" class="jnpf-add-modal jnpf-preview-modal">
    <a-tabs v-model:active-key="state.previewType" size="small" v-if="state.type === 'webDesign' || state.type === 'flow'">
      <a-tab-pane :key="0" tab="设计中" />
      <a-tab-pane :key="1" tab="已发布" v-if="state.isRelease" />
    </a-tabs>
    <div class="add-main">
      <div class="add-item add-item-left" @click="previewPc()">
        <i class="add-icon icon-ym icon-ym-pc"></i>
        <div class="add-txt">
          <p class="add-title">Web预览</p>
        </div>
      </div>
      <div class="add-item" @click="previewApp()">
        <i class="add-icon icon-ym icon-ym-mobile"></i>
        <div class="add-txt">
          <p class="add-title">App预览</p>
        </div>
      </div>
    </div>
    <BasicModal v-bind="$attrs" @register="registerQrModal" title="预览" :footer="null" :width="400" class="jnpf-qrcode-modal">
      <jnpf-qrcode :static-text="qrCodeText" :width="280" />
      <p class="tip">打开手机APP扫码预览</p>
    </BasicModal>
  </BasicModal>
</template>
<style lang="scss">
.jnpf-qrcode-modal {
  .jnpf-qrcode {
    padding: 10px;
  }

  .tip {
    padding-bottom: 20px;
    margin-top: 10px;
    font-size: 18px;
    color: var(--text-color-secondary);
    text-align: center;
  }
}
</style>
