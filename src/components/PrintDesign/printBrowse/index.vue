<script lang="ts" setup>
import { computed, reactive, toRefs, unref } from 'vue';
import { hiprint } from 'vue-plugin-hiprint';

import { useGlobSetting } from '@jnpf/hooks';
import { BasicModal, useModalInner } from '@jnpf/ui/modal';

import { useUserStore } from '@vben/stores';

import dayjs from 'dayjs';
import $ from 'jquery';

import { getBatchData } from '#/api/system/printDev';
import logoImg from '#/assets/images/jnpf.png';
import { useFlowState } from '#/hooks/flow/useFlowStatus';
import { $t } from '#/locales';
import { getAuthMediaUrl } from '#/utils/jnpf';

interface State {
  fullName: any;
  hiprintTemplate: any;
  dataList: any[];
  loading: boolean;
  systemInfo: any;
}

const state = reactive<State>({
  fullName: undefined,
  hiprintTemplate: undefined,
  dataList: [],
  loading: false,
  systemInfo: {
    printer: '',
    printTime: '',
  },
});
const { loading } = toRefs(state);
const userStore = useUserStore();
const [registerModal, { closeModal, changeLoading }] = useModalInner(init);
const { getFlowStateContent } = useFlowState();
const globSetting = useGlobSetting();

const getUserInfo: any = computed(() => userStore.getUserInfo || {});

/**
 * 初始化
 * @param data
 */
async function init(data) {
  const { id, formInfo = [] } = data || {};
  if (!id || !formInfo.length) return;
  $('#previewDesignedWrap').html(null);
  changeLoading(true);

  state.loading = true;
  const { data: resData } = (await getBatchData({ id, formInfo })) || {};
  state.loading = false;
  changeLoading(false);
  if (!resData) return;
  getSystemInfo();
  const printDataArr = resData?.map((item, index) => {
    let { printData, printTemplate, operatorRecordList = [], convertConfig = '' } = item || {};
    try {
      const targetTpl = JSON.parse(printTemplate);
      if (index === 0) {
        state.hiprintTemplate = new hiprint.PrintTemplate({ template: targetTpl });
        state.fullName = item.fullName || '';
      }
      if (convertConfig) printData = handleConvert(printData, convertConfig);
      printData.operatorRecordList = operatorRecordList.map((o) => ({
        ...o,
        handleTime: dayjs(o.handleTime).format('YYYY-MM-DD HH:mm:ss'),
        handleStatus: getFlowStateContent(o.handleStatus),
      }));
      printData.systemInfo = state.systemInfo;
      return printData;
    } catch {
      $('#previewDesignedWrap').append('<div class="print-single-wrap"><div class="tpl-invalid">模板已失效，请重新设计</div></div>');
      return null;
    }
  });
  if (!state.hiprintTemplate) return;
  state.dataList = [...printDataArr];
  initHinnn();
  const tplHtml = state.hiprintTemplate?.getHtml(state.dataList);
  $('#previewDesignedWrap').html(tplHtml);
}
/**
 * 下载文件
 */
function handleDownload() {
  if (!state.hiprintTemplate || !state.dataList?.length) return;
  state.hiprintTemplate?.toPdf(state.dataList, `${state.fullName}_${dayjs().format('YYYYMMDDHHmmss')}`, { isDownload: true }).then(() => {});
}
/**
 * 打印文件
 */
function handlePrint() {
  if (!state.hiprintTemplate || !state.dataList?.length) return;
  state.loading = true;
  const options = { leftOffset: 0, topOffset: 0 };
  state.hiprintTemplate?.print(state.dataList, options, {
    callback: () => {
      state.loading = false;
    },
    styleHandler: () => {
      return '<link rel="stylesheet" href="/css/print-lock.css" />';
    },
  });
}
function handleConvert(data, convertConfig) {
  const convertConfigList = JSON.parse(convertConfig);
  for (const e of convertConfigList) {
    if (e.type !== 'singleImg') continue;
    const table = e.field.split('.')[0];
    const field = e.field.split('.')[1];
    if (!Reflect.has(data, table)) continue;
    for (let j = 0; j < data[table].length; j++) {
      if (Reflect.has(data[table][j], field) && data[table][j][field]) {
        // 图片加前缀
        data[table][j][field] = getImgUrl(data[table][j][field]);
      }
    }
  }
  return data;
}
// 获取系统信息
function getSystemInfo() {
  const systemPrinter = `${unref(getUserInfo)?.userName}/${unref(getUserInfo)?.userAccount}`;
  const systemPrintTime = dayjs(Date.now()).format('YYYY-MM-DD HH:mm:ss');
  state.systemInfo.printer = systemPrinter;
  state.systemInfo.printTime = systemPrintTime;
}
function getImgUrl(url) {
  return getAuthMediaUrl(url, false);
}
// 重写hinnn
function initHinnn() {
  if (!(window as any).hinnn) return;
  (window as any).hinnn.apiUrl = globSetting.apiURL;
  (window as any).hinnn.getAuthMediaUrl = getImgUrl;
  (window as any).hinnn.dateFormat = function (date, format) {
    if (!date) return '';
    if (!Number.isNaN(date) && typeof date === 'string') date = Number(date);
    format = format.replaceAll('y', 'Y').replaceAll('d', 'D');
    return dayjs(date).format(format);
  };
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
    destroy-on-close
    class="jnpf-full-modal full-modal jnpf-print-preview-modal">
    <template #title>
      <div class="jnpf-full-modal-header">
        <div class="header-title">
          <img :src="logoImg" class="header-logo" />
          <span class="header-dot"></span>
          <p class="header-txt">打印预览</p>
        </div>
        <a-space class="options" :size="10">
          <a-button type="primary" @click="handleDownload" :disabled="loading">导出PDF</a-button>
          <a-button type="primary" @click="handlePrint" :disabled="loading">{{ $t('common.printText') }}</a-button>
          <a-button @click="closeModal()">{{ $t('common.cancelText') }}</a-button>
        </a-space>
      </div>
    </template>
    <div id="previewDesignedWrap"></div>
  </BasicModal>
</template>
<style lang="scss">
#previewDesignedWrap {
  height: calc(100%);
  overflow: hidden auto;
}

.jnpf-full-modal.jnpf-print-preview-modal {
  .ant-modal-body > .scrollbar {
    padding: 0 !important;
  }

  .scrollbar__view {
    overflow: hidden auto !important;
  }

  .hiprint-printPanel {
    margin-bottom: 10px;

    &:last-child {
      margin-bottom: 0;
    }

    .hiprint-printPaper {
      margin: 10px auto;
      background-color: #fff;
    }
  }

  .tpl-invalid {
    box-sizing: border-box;
    width: 210mm;
    height: 296mm;
    padding-top: 20px;
    margin: 0 auto;
    font-size: 16px;
    text-align: center;
    background: #fff;
  }
}

#hiwprint_iframe {
  border: 0 !important;
}
</style>
