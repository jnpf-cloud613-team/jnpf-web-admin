<script lang="ts" setup>
import { computed, nextTick, ref, watch } from 'vue';

import { cloneDeep } from 'lodash-es';

import ConditionMain from '#/components/ColumnDesign/src/components/ConditionMain.vue';
import { systemComponentsList } from '#/components/FormGenerator/src/helper/config';
import { simpleSourceTypeOptions } from '#/utils/define';

import FlowFormModal from './components/FlowFormModal.vue';
import HeaderContainer from './components/HeaderContainer.vue';

defineOptions({ inheritAttrs: false });
const props = defineProps([
  'formFieldsOptions',
  'formConf',
  'updateJnpfData',
  'dataSourceForm',
  'dataSourceFormList',
  'updateBpmnProperties',
  'getFormFieldList',
  'updateFormFieldList',
  'updateTransferList',
]);

defineExpose({ initCondition });

const conditionMainRef = ref();
const getDataSourceFormList = computed(() => cloneDeep(props.dataSourceFormList).filter((o) => o.id == props.formConf.dataSourceForm));
const getDataSourceForm = computed(() => cloneDeep(props.dataSourceForm || []).filter((o) => o.id == props.formConf.dataSourceForm));

watch(
  () => props.formConf,
  () => props.updateJnpfData(),
  { deep: true, immediate: true },
);

function initCondition() {
  nextTick(() => {
    const jnpfKey = props.formConf.primaryKeyPolicy === 1 ? 'input' : 'inputNumber';
    conditionMainRef.value?.init({
      conditionList: props.formConf.ruleList || [],
      matchLogic: props.formConf.ruleMatchLogic,
      fieldOptions: [{ id: '@formId', fullName: '@表单ID', __config__: { jnpfKey } }, ...(props.formFieldsOptions || [])],
    });
  });
}
function onFormIdChange(id, item) {
  if (id && props.formConf.formId === id) return;
  if (!id) return handleNull();
  props.formConf.formName = item.fullName;
  props.formConf.formId = id;
  props.formConf.ruleList = [];
  props.formConf.ruleMatchLogic = 'and';
  props.formConf.transferList = [];
  props.formConf.content = `在[${item.fullName}]表单中新增数据`;
  props.updateBpmnProperties('elementBodyName', props.formConf.content);
  props.getFormFieldList(id, 'addDataForm', false, false);
}
function handleNull() {
  props.formConf.formName = '';
  props.formConf.formId = '';
  props.formConf.ruleList = [];
  props.formConf.ruleMatchLogic = 'and';
  props.formConf.transferList = [];
  props.updateFormFieldList();
  initCondition();
  props.formConf.content = '';
  props.updateBpmnProperties('elementBodyName', '');
}
function onDataSourceFormChange() {
  props.formConf.ruleList = [];
  props.formConf.ruleMatchLogic = 'and';
  props.updateTransferList('addDataForm');
  initCondition();
}
function onConditionConfirm(data) {
  props.formConf.ruleList = data.conditionList || [];
  props.formConf.ruleMatchLogic = data.matchLogic || [];
}
function delTransferItem(index) {
  props.formConf.transferList.splice(index, 1);
}
function addTransferItem() {
  props.formConf.transferList.push({ targetField: '', targetFieldLabel: '', sourceType: 1, sourceValue: '', required: false });
}
function getTargetOptions(index: number) {
  const ignoreOptions: any[] = [];
  for (let i = 0; i < props.formConf.transferList.length; i++) {
    const e = props.formConf.transferList[i];
    if (e.targetField && index !== i) ignoreOptions.push(e.targetField);
  }
  return (props.formFieldsOptions || []).filter((o) => !ignoreOptions.includes(o.id) && !['table', ...systemComponentsList].includes(o?.__config__?.jnpfKey));
}
</script>
<template>
  <HeaderContainer :form-conf="formConf" @on-node-name-change="updateBpmnProperties('nodeName', $event)" />
  <a-form :colon="false" :model="formConf" class="config-content" layout="vertical">
    <a-form-item label="目标表单">
      <FlowFormModal :value="formConf.formId" :title="formConf.formName" type="1" @change="onFormIdChange" />
    </a-form-item>
    <a-form-item label="选择数据源">
      <div class="countersign-cell">
        <jnpf-select v-model:value="formConf.dataSourceForm" :options="dataSourceFormList" show-search allow-clear @change="onDataSourceFormChange" />
        <span class="w-[220px]">的数据新增至目标表单</span>
      </div>
    </a-form-item>
    <a-form-item label="字段设置" class="!flex-nowrap">
      <div class="common-tip">[必填]字段默认展示且不可删除，请至少设置一个字段</div>
      <div class="condition-main mt-[12px]" v-if="formConf?.transferList?.length">
        <a-row :gutter="8" v-for="(item, index) in formConf.transferList" :key="index" class="mt-[10px]">
          <a-col :span="7">
            <jnpf-select
              v-model:value="item.targetField"
              :options="getTargetOptions(index)"
              show-search
              allow-clear
              :disabled="item.required"
              :field-names="{ options: 'options1' }" />
          </a-col>
          <a-col :span="2" class="leading-[32px]">设为</a-col>
          <a-col :span="6">
            <jnpf-select v-model:value="item.sourceType" :options="simpleSourceTypeOptions" @change="item.sourceValue = ''" />
          </a-col>
          <a-col :span="8">
            <jnpf-select
              v-model:value="item.sourceValue"
              :options="getDataSourceFormList"
              show-search
              allow-clear
              :field-names="{ options: 'children' }"
              v-if="item.sourceType === 1" />
            <a-input v-model:value="item.sourceValue" placeholder="请输入" allow-clear v-if="item.sourceType === 2" />
          </a-col>
          <a-col :span="1" class="text-center" v-if="!item.required">
            <i class="icon-ym icon-ym-btn-clearn" @click="delTransferItem(index)"></i>
          </a-col>
        </a-row>
      </div>
      <span class="link-text mt-[10px] inline-block" @click="addTransferItem"><i class="icon-ym icon-ym-btn-add mr-[4px] text-[14px]"></i>添加字段</span>
    </a-form-item>
    <a-form-item label="数据校验">
      <div class="common-tip mb-[12px]">判断目标表单中是否已存在数据，存在时不新增数据</div>
      <ConditionMain ref="conditionMainRef" bordered compact show-field-value-type :value-field-options="getDataSourceForm" @confirm="onConditionConfirm" />
    </a-form-item>
  </a-form>
</template>
