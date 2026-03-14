<script lang="ts" setup>
import { openWindow } from '@jnpf/utils';

defineProps({
  list: {
    default: () => [],
    type: Array as any,
  },
  otherList: {
    default: () => [],
    type: Array as any,
  },
});
</script>
<template>
  <div class="help-pane dashboard-pane">
    <div class="dashboard-header">
      <div class="dashboard-header-title">使用帮助</div>
    </div>
    <div class="help-list">
      <div class="help-item" v-for="(item, i) in list" :key="i" @click="openWindow(item.url)">{{ item.name }}</div>
    </div>
    <a-divider class="!mb-[10px] !mt-[20px]" />
    <div class="dashboard-header">
      <div class="dashboard-header-title">其他帮助</div>
    </div>
    <div class="help-list other-help-list">
      <div class="help-item" v-for="(item, i) in otherList" :key="i" @click="openWindow(item.url)">
        <i class="icon-ym icon-ym-video-help"></i>{{ item.name }}
      </div>
    </div>
  </div>
</template>
