<script lang="ts" setup>
import type { EchartsUIType } from '@vben/plugins/echarts';

import { onMounted, ref } from 'vue';

import { EchartsUI, useEcharts } from '@vben/plugins/echarts';

const props = defineProps({
  data: {
    default: () => [],
    type: Array as any,
  },
});

const chartRef = ref<EchartsUIType>();
const { renderEcharts } = useEcharts(chartRef);

function init() {
  if (!props.data.length) return;
  const xAxisData = props.data[0].category || [];
  const series: any = [];
  for (let i = 0; i < props.data.length; i++) {
    const item = {
      name: props.data[i].name,
      data: props.data[i].data,
      type: 'bar',
      barMaxWidth: 80,
    };
    series.push(item);
  }
  const options: any = {
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        lineStyle: {
          width: 1,
          color: '#019680',
        },
      },
    },
    grid: { left: '10px', right: '10px', top: '50px', bottom: 0, containLabel: true },
    xAxis: {
      name: '时间',
      type: 'category',
      axisLine: {
        symbol: ['none', 'arrow'],
      },
      data: xAxisData,
    },
    yAxis: {
      type: 'value',
      splitNumber: 4,
      axisLine: {
        symbol: ['none', 'arrow'],
      },
      name: '数量',
    },
    legend: {
      show: true,
      right: 0,
    },
    series,
  };
  renderEcharts(options);
}

onMounted(() => {
  init();
});
</script>

<template>
  <EchartsUI ref="chartRef" height="400px" />
</template>
