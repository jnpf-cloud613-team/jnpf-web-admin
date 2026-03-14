<script setup lang="ts">
defineProps(['qrCode', 'getCustomRowNameList', 'getMaxRows', 'jnpfUniverRef', 'cellFromDialogValue', 'startColumn', 'startRow', 'dataSetList', 'queryList']);

const errorCorrectionLevelOptions = [
  { id: 'L', fullName: 'L级7%' },
  { id: 'M', fullName: 'M级15%' },
  { id: 'Q', fullName: 'Q级25%' },
  { id: 'H', fullName: 'H级30%' },
];
</script>

<template>
  <a-form-item label="实点颜色">
    <jnpf-color-picker v-model:value="qrCode.qrCodeOption.color.dark" size="small" />
  </a-form-item>
  <a-form-item label="容错率">
    <jnpf-select v-model:value="qrCode.qrCodeOption.errorCorrectionLevel" :options="errorCorrectionLevelOptions" />
  </a-form-item>
  <a-form-item label="固定值">
    <a-input v-model:value="qrCode.field" :maxlength="256" allow-clear />
  </a-form-item>
</template>
