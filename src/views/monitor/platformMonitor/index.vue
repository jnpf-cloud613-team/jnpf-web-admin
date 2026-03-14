<script lang="ts" setup>
import type { EchartsUIType } from '@vben/plugins/echarts';

import { onMounted, onUnmounted, reactive, ref, toRefs } from 'vue';

import { formatToDateTime } from '@jnpf/utils';

import { EchartsUI, useEcharts } from '@vben/plugins/echarts';

import { getSysMonitor } from '#/api/system/monitor';

defineOptions({ name: 'MonitorPlatformMonitor' });

interface State {
  loading: boolean;
  monitor: any;
  system: any;
  cpu: any;
  memory: any;
  disk: any;
  cpuPercentage: number;
  memoryPercentage: number;
  diskPercentage: number;
  cpuInfo: any;
  memoryInfo: any;
}

const cpuChartRef = ref<EchartsUIType>();
const { renderEcharts: renderCpuEcharts } = useEcharts(cpuChartRef);
const memoryChartRef = ref<EchartsUIType>();
const { renderEcharts } = useEcharts(memoryChartRef);
const state = reactive<State>({
  loading: true,
  monitor: null,
  system: {
    os: '',
    day: '',
    ip: '',
  },
  cpu: {
    name: '',
    package: '',
    core: '',
    coreNumber: '',
    logic: '',
    used: '',
    idle: '',
  },
  memory: {
    total: '',
    available: '',
    used: '',
    usageRate: '',
  },
  disk: {
    total: '',
    available: '',
    used: '',
    usageRate: '',
  },
  cpuPercentage: 0,
  memoryPercentage: 0,
  diskPercentage: 0,
  cpuInfo: {
    tooltip: {
      trigger: 'axis',
    },
    grid: {
      top: '10%',
      left: '2%',
      right: '10%',
      bottom: '2%',
      containLabel: true,
    },
    xAxis: {
      type: 'category',
      name: '时间',
      boundaryGap: false,
      axisLine: {
        symbol: ['none', 'arrow'],
      },
      data: [],
    },
    yAxis: {
      type: 'value',
      name: '使用率(%)',
      min: 0,
      max: 100,
      axisLine: {
        symbol: ['none', 'arrow'],
      },
      interval: 20,
    },
    series: [
      {
        data: [],
        type: 'line',
        areaStyle: {
          color: 'rgb(32, 160, 255)', // 改变区域颜色
        },
        itemStyle: {
          color: '#6fbae1',
          lineStyle: {
            color: '#6fbae1', // 改变折线颜色
          },
        },
      },
    ],
  },
  memoryInfo: {
    tooltip: {
      trigger: 'axis',
    },
    grid: {
      top: '10%',
      left: '2%',
      right: '10%',
      bottom: '2%',
      containLabel: true,
    },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      name: '时间',
      axisLine: {
        symbol: ['none', 'arrow'],
      },
      data: [],
    },
    yAxis: {
      type: 'value',
      name: '使用率(%)',
      min: 0,
      max: 100,
      interval: 20,
      axisLine: {
        symbol: ['none', 'arrow'],
      },
    },
    series: [
      {
        data: [],
        type: 'line',
        areaStyle: {
          color: 'rgb(32, 160, 255)', // 改变区域颜色
        },
        itemStyle: {
          color: '#6fbae1',
          lineStyle: {
            color: '#6fbae1', // 改变折线颜色
          },
        },
      },
    ],
  },
});
const { loading, system, cpu, memory, disk, cpuPercentage, memoryPercentage, diskPercentage } = toRefs(state);

function initData(isInit = false) {
  getSysMonitor()
    .then((res) => {
      if (!res.data) return;
      state.system = res.data.system;
      state.cpu = res.data.cpu;
      state.memory = res.data.memory;
      state.disk = res.data.disk;
      state.cpuPercentage = state.cpu.used == '0.00' ? 0 : Number(state.cpu.used);
      state.memoryPercentage = state.memory.usageRate == '0.00' ? 0 : Number(state.memory.usageRate);
      state.diskPercentage = state.disk.usageRate == '0.00' ? 0 : Number(state.disk.usageRate);
      if (state.cpuInfo.xAxis.data.length >= 8) {
        state.cpuInfo.xAxis.data.shift();
        state.memoryInfo.xAxis.data.shift();
        state.cpuInfo.series[0].data.shift();
        state.memoryInfo.series[0].data.shift();
      }
      state.cpuInfo.xAxis.data.push(formatToDateTime(res.data.time, 'HH:mm:ss'));
      state.memoryInfo.xAxis.data.push(formatToDateTime(res.data.time, 'HH:mm:ss'));
      state.cpuInfo.series[0].data.push(Number.parseFloat(state.cpu.used));
      state.memoryInfo.series[0].data.push(Number.parseFloat(state.memory.usageRate));
      state.loading = false;
      renderCpuEcharts(state.cpuInfo, !!isInit);
      renderEcharts(state.memoryInfo, !!isInit);
    })
    .catch(() => {
      state.loading = false;
    });
}

function customColors(percentage) {
  if (percentage < 70) return '#5cb87a';
  if (percentage < 90) return '#e6a23c';
  return '#f56c6c';
}

onMounted(() => {
  initData(true);
  state.monitor = setInterval(initData, 5000);
});
onUnmounted(() => {
  if (state.monitor) clearInterval(state.monitor);
});
</script>
<template>
  <div class="monitor-container" v-loading="loading">
    <a-row :gutter="10">
      <a-col :span="24">
        <a-card shadow="never" :bordered="false">
          <template #title>
            <div class="title">
              服务器信息
              <span>系统：{{ system.os }}</span>
              <span>IP：{{ system.ip }}</span>
              <span>项目已不间断运行：{{ system.day }}</span>
            </div>
          </template>
          <div class="info">
            <a-row>
              <a-col :xs="24" :sm="24" :md="8" :lg="8" :xl="8">
                <h3>CPU使用率</h3>
                <a-tooltip placement="top">
                  <template #title>
                    <p>{{ cpu.name }}</p>
                    <p>{{ cpu.packageName }}</p>
                    <p>{{ cpu.core }}</p>
                    <p>{{ cpu.logic }}</p>
                  </template>
                  <a-progress class="content" type="circle" :percent="cpuPercentage" :stroke-color="customColors(cpuPercentage)" />
                </a-tooltip>
                <div class="footer">{{ cpu.coreNumber }} 核心</div>
              </a-col>
              <a-col :xs="24" :sm="24" :md="8" :lg="8" :xl="8">
                <h3>内存使用率</h3>
                <a-tooltip placement="top">
                  <template #title>
                    <p>总量：{{ memory.total }}</p>
                    <p>已使用：{{ memory.used }}</p>
                    <p>空闲：{{ memory.available }}</p>
                  </template>
                  <a-progress class="content" type="circle" :percent="memoryPercentage" :stroke-color="customColors(memoryPercentage)" />
                </a-tooltip>
                <div class="footer">{{ memory.used }} / {{ memory.total }}</div>
              </a-col>
              <a-col :xs="24" :sm="24" :md="8" :lg="8" :xl="8">
                <h3>磁盘使用率</h3>
                <a-tooltip placement="top">
                  <template #title>
                    <p>总量：{{ disk.total }}</p>
                    <p>空闲：{{ disk.available }}</p>
                  </template>
                  <a-progress class="content" type="circle" :percent="diskPercentage" :stroke-color="customColors(diskPercentage)" />
                </a-tooltip>
                <div class="footer">{{ disk.used }} / {{ disk.total }}</div>
              </a-col>
            </a-row>
          </div>
        </a-card>
      </a-col>
    </a-row>
    <a-row :gutter="10">
      <a-col :xs="24" :sm="24" :md="12" :lg="12" :xl="12" class="mt-[10px]">
        <a-card shadow="never" :bordered="false" title="CPU">
          <EchartsUI ref="cpuChartRef" />
        </a-card>
      </a-col>
      <a-col :xs="24" :sm="24" :md="12" :lg="12" :xl="12" class="mt-[10px]">
        <a-card shadow="never" :bordered="false" title="内存">
          <EchartsUI ref="memoryChartRef" />
        </a-card>
      </a-col>
    </a-row>
  </div>
</template>
<style lang="scss" scoped>
.monitor-container {
  height: 100%;

  .ant-card {
    border-radius: 10px;
  }

  :deep(.title) {
    display: inline-block;
    line-height: 32px;

    span {
      display: inline-block;
      padding: 0 8px;
      font-size: 14px;
    }
  }

  .info {
    padding: 20px 0;
    overflow: hidden;
    text-align: center;

    h3 {
      font-size: 16px;
      font-weight: normal;
    }

    .content {
      padding: 5px 0;
    }
  }
}
</style>
