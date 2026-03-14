<script lang="ts" setup>
import { computed, ref, unref } from 'vue';

import { usePreferences } from '@vben/preferences';

import { omit } from 'lodash-es';

import emptyImgDark from '#/assets/images/generator/columnType1-dark.png';
import emptyImg from '#/assets/images/generator/columnType1.png';

import ColumnMain from './components/Main.vue';
import ColumnMainApp from './components/MainApp.vue';

const props = defineProps(['columnData', 'appColumnData', 'formInfo', 'viewFields', 'interfaceParam', 'interfaceHasPage']);
const emit = defineEmits(['toggleWebType']);
defineExpose({ getData });

const columnMain = ref<any>(null);
const columnMainApp = ref<any>(null);
const showType = ref('pc');
const { isDark } = usePreferences();

const getBindValue = computed(() => ({ ...omit(props, ['columnData', 'appColumnData']), conf: props.columnData }));
const getAppBindValue = computed(() => ({ ...omit(props, ['columnData', 'appColumnData']), conf: props.appColumnData }));
const getEmptyImg = computed(() => (isDark.value ? emptyImgDark : emptyImg));

// 供父组件使用 获取表单JSON
function getData() {
  return new Promise((resolve, reject) => {
    const columnData = unref(columnMain).getData();
    if (!columnData) reject();
    const appColumnData = unref(columnMainApp).getData();
    if (!appColumnData.columnList || !appColumnData.columnList.length) {
      appColumnData.columnList = columnData.columnList;
    }
    resolve({ columnData, appColumnData, target: 2 });
  });
}
function toggleWebType() {
  emit('toggleWebType', 2);
}
</script>
<template>
  <div class="jnpf-basic-column-design">
    <div class="h-full" v-show="formInfo.webType == 2 || formInfo.webType == 4">
      <ColumnMain ref="columnMain" v-bind="getBindValue" v-show="showType === 'pc'" />
      <ColumnMainApp ref="columnMainApp" v-bind="getAppBindValue" v-show="showType === 'app'" />
      <div class="head-tabs">
        <a-button pre-icon="icon-ym icon-ym-pc" type="link" :class="{ 'unActive-btn': showType != 'pc' }" @click="showType = 'pc'">桌面端</a-button>
        <a-button pre-icon="icon-ym icon-ym-mobile" type="link" :class="{ 'unActive-btn': showType != 'app' }" @click="showType = 'app'">移动端</a-button>
      </div>
    </div>
    <div class="column-empty-box" v-show="formInfo.webType == 1">
      <img :src="getEmptyImg" class="empty-img" />
      <p>开启后，表单带有数据列表</p>
      <a-button type="primary" class="w-[150px]" size="large" @click="toggleWebType">开启列表</a-button>
    </div>
  </div>
</template>
<style lang="scss">
@use '../style/index.scss' as *;
</style>
