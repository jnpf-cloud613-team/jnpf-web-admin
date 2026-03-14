<script lang="ts" setup>
import { computed, inject, reactive, toRefs, unref } from 'vue';

import { useMessage } from '@jnpf/hooks';
import { BasicModal, useModal, useModalInner } from '@jnpf/ui/modal';
import { formatToDateTime, isEmpty } from '@jnpf/utils';

import { cloneDeep } from 'lodash-es';

import { systemFieldOptions } from '#/utils/define';

import { conditionTypeOptions, conditionTypeOptions1, logicOptions, symbolOptions } from '../../helper/define';
import FormulaModal from './FormulaModal.vue';

defineOptions({ inheritAttrs: false });

const emit = defineEmits(['register', 'confirm']);

interface State {
  conditions: any[];
  formFieldsOptions: any[];
  usedFormItems: any[];
  matchLogic: string;
  activeIndex: number;
  activeChildIndex: number;
}

const state = reactive<State>({
  conditions: [],
  formFieldsOptions: [],
  usedFormItems: [],
  matchLogic: 'and',
  activeIndex: 0,
  activeChildIndex: 0,
});
const { conditions, usedFormItems, matchLogic } = toRefs(state);
const emptyChildItem = {
  fieldName: '',
  symbolName: '',
  fieldValue: undefined,
  fieldType: 1,
  fieldValueType: 2,
  fieldLabel: '',
  fieldValueJnpfKey: '',
  logicName: '并且',
  field: '',
  symbol: '',
  logic: '&&',
  jnpfKey: '',
  cellKey: Date.now(),
};
const emptyItem = { logic: 'and', groups: [emptyChildItem] };
const { createMessage } = useMessage();
const bpmn: (() => string | undefined) | undefined = inject('bpmn');
const [registerModal, { closeModal }] = useModalInner(init);
const [registerFormulaModal, { openModal: openFormulaModal }] = useModal();

const getBpmn = computed(() => (bpmn as () => any)());
const getJnpfGlobalData = computed(() => {
  const jnpfData: any = unref(getBpmn).get('jnpfData');
  return jnpfData?.getValue('global') || {};
});
const getSystemFieldOptions = computed(() => systemFieldOptions.map((o) => ({ ...o, label: o.fullName ? `${o.id}(${o.fullName})` : o.id })));
const getParameterList = computed(() => unref(getJnpfGlobalData).globalParameterList || []);

function init(data) {
  state.usedFormItems = data.usedFormItems || [];
  state.formFieldsOptions = data.formFieldsOptions || [];
  state.matchLogic = cloneDeep(data.matchLogic) || 'and';
  state.conditions = cloneDeep(data.conditions) || [];
  if (!state.conditions.length) addGroup();
}
function addItem(index) {
  state.conditions[index].groups.push(cloneDeep(emptyChildItem));
}
function delItem(index, childIndex) {
  state.conditions[index].groups.splice(childIndex, 1);
  if (!state.conditions[index].groups.length) delGroup(index);
}
function addGroup() {
  state.conditions.push(cloneDeep(emptyItem));
}
function delGroup(index) {
  state.conditions.splice(index, 1);
}
function editFormula(item, index, childIndex) {
  state.activeIndex = index;
  state.activeChildIndex = childIndex;
  openFormulaModal(true, { value: item.field, fieldsOptions: state.formFieldsOptions });
}
function updateFormula(formula) {
  state.conditions[state.activeIndex].groups[state.activeChildIndex].field = formula;
  state.conditions[state.activeIndex].groups[state.activeChildIndex].fieldName = formula;
}
function onFieldTypeChange(item) {
  item.field = '';
  handleNull(item);
}
function onFieldChange(item, val, data, index, childIndex) {
  if (!val) return handleNull(item);
  item.fieldName = data.__config__.label;
  item.jnpfKey = data.__config__.jnpfKey;
  const newItem = cloneDeep(emptyChildItem);
  for (const key of Object.keys(newItem)) {
    newItem[key] = item[key];
  }
  item = { ...newItem, ...data };
  if (item.fieldValueType == 2) {
    item.fieldValue = undefined;
    item.fieldLabel = '';
    item.fieldValueJnpfKey = '';
  }
  state.conditions[index].groups[childIndex] = item;
}
function handleNull(item) {
  item.fieldName = '';
  item.jnpfKey = '';
  if (item.fieldValueType == 2) {
    item.fieldValue = undefined;
    item.fieldLabel = '';
    item.fieldValueJnpfKey = '';
  }
}
function onSymbolChange(item, val, data) {
  item.symbolName = val ? data.fullName : '';
}
function onFieldValueChange(item, val, data) {
  item.fieldLabel = val ? data.fullName : '';
  item.fieldValueJnpfKey = val ? data.__config__.jnpfKey : '';
}
function onFieldValueTypeChange(item) {
  item.fieldValue = '';
  item.fieldLabel = '';
  item.fieldValueJnpfKey = '';
}
function onConditionDateChange(val, item) {
  if (!val) return (item.fieldLabel = '');
  const format = item.format || 'YYYY-MM-DD HH:mm:ss';
  item.fieldLabel = formatToDateTime(val, format);
}
function onConditionListChange(item, val, data) {
  if (!val) return (item.fieldLabel = '');
  const labelList = data.map((o) => o.fullName);
  item.fieldLabel = labelList.join('/');
}
function onConditionOrganizeChange(item, val, data) {
  if (!val) return (item.fieldLabel = '');
  item.fieldLabel = data.orgNameTree || '';
}
function onConditionObjChange(item, val, data) {
  if (!val) return (item.fieldLabel = '');
  item.fieldLabel = data.fullName || '';
}
function onConfigurationChange(item, val, data) {
  if (!val) return (item.fieldLabel = '');
  item.fieldLabel = data.fieldName || '';
}
function exist() {
  let isOk = true;
  for (let i = 0; i < state.conditions.length; i++) {
    const e = state.conditions[i];
    for (let j = 0; j < e.groups.length; j++) {
      const child = e.groups[j];
      if (!child.field) {
        createMessage.warning(child.fieldType == 1 ? '条件字段不能为空' : '条件公式不能为空');
        isOk = false;
        return;
      }
      if (!child.symbol) {
        createMessage.warning('条件符号不能为空');
        isOk = false;
        return;
      }
      if (!['notNull', 'null'].includes(child.symbol) && ((!child.fieldValue && child.fieldValue !== 0) || isEmpty(child.fieldValue))) {
        createMessage.warning('数据值不能为空');
        isOk = false;
        return;
      }
    }
  }
  return isOk;
}
function handleSubmit() {
  if (!state.conditions.length) return createMessage.warning('请设置条件组');
  if (!exist()) return false;
  const values = {
    matchLogic: state.matchLogic,
    conditions: cloneDeep(state.conditions),
  };
  emit('confirm', values);
  closeModal();
}
</script>
<template>
  <BasicModal v-bind="$attrs" @register="registerModal" title="设置条件" :width="800" @ok="handleSubmit" destroy-on-close class="jnpf-condition-modal">
    <div class="condition-main">
      <div class="mb-[10px]" v-if="conditions?.length">
        <jnpf-radio v-model:value="matchLogic" :options="logicOptions" option-type="button" button-style="solid" />
      </div>
      <div class="condition-item" v-for="(item, index) in conditions" :key="index">
        <div class="condition-item-title">
          <div>条件组</div>
          <i class="icon-ym icon-ym-nav-close" @click="delGroup(index)"></i>
        </div>
        <div class="condition-item-content">
          <div class="condition-item-cap">
            以下条件全部执行：
            <jnpf-radio v-model:value="item.logic" :options="logicOptions" option-type="button" button-style="solid" size="small" />
          </div>
          <a-row :gutter="8" v-for="(child, childIndex) in item.groups" :key="index + childIndex" class="mb-[10px]">
            <a-col :span="3">
              <jnpf-select v-model:value="child.fieldType" :options="conditionTypeOptions" @change="onFieldTypeChange(child)" />
            </a-col>
            <a-col :span="5">
              <jnpf-select
                v-model:value="child.field"
                :options="usedFormItems"
                allow-clear
                show-search
                :field-names="{ options: 'options1' }"
                class="!flex-1"
                @change="(val, data) => onFieldChange(child, val, data, index, childIndex)"
                v-if="child.fieldType === 1" />
              <a-button @click="editFormula(child, index, childIndex)" class="!flex-1" v-if="child.fieldType === 3">公式编辑</a-button>
            </a-col>
            <a-col :span="4">
              <jnpf-select
                class="w-full"
                v-model:value="child.symbol"
                :options="child.fieldValueType != 2 ? symbolOptions.filter((o) => !['in', 'notIn'].includes(o.id)) : symbolOptions"
                @change="(val, data) => onSymbolChange(child, val, data)" />
            </a-col>
            <a-col :span="4">
              <jnpf-select
                v-model:value="child.fieldValueType"
                :disabled="['in', 'notIn'].includes(child.symbol) ? true : child.disabled"
                :options="conditionTypeOptions1"
                @change="onFieldValueTypeChange(child)" />
            </a-col>
            <a-col :span="7" class="!flex">
              <jnpf-select
                v-model:value="child.fieldValue"
                :options="usedFormItems"
                allow-clear
                show-search
                :field-names="{ options: 'options1' }"
                @change="(val, data) => onFieldValueChange(child, val, data)"
                v-if="child.fieldValueType === 1" />
              <div class="w-[150px] flex-1" v-if="child.fieldValueType === 2">
                <template v-if="child.jnpfKey === 'inputNumber'">
                  <a-input-number v-model:value="child.fieldValue" placeholder="请输入" :precision="child.precision" />
                </template>
                <template v-else-if="child.jnpfKey === 'calculate'">
                  <a-input-number v-model:value="child.fieldValue" placeholder="请输入" :precision="2" />
                </template>
                <template v-else-if="['rate', 'slider'].includes(child.jnpfKey)">
                  <a-input-number v-model:value="child.fieldValue" placeholder="请输入" />
                </template>
                <template v-else-if="child.jnpfKey === 'switch'">
                  <jnpf-switch v-model:value="child.fieldValue" />
                </template>
                <template v-else-if="child.jnpfKey === 'timePicker'">
                  <jnpf-time-picker v-model:value="child.fieldValue" :format="child.format || 'HH:mm:ss'" allow-clear />
                </template>
                <template v-else-if="['datePicker', 'createTime', 'modifyTime', 'dateCalculate'].includes(child.jnpfKey)">
                  <jnpf-date-picker
                    v-model:value="child.fieldValue"
                    :format="child.format || 'YYYY-MM-DD HH:mm:ss'"
                    allow-clear
                    @change="onConditionDateChange($event, child)" />
                </template>
                <template v-else-if="['organizeSelect', 'currOrganize'].includes(child.jnpfKey)">
                  <jnpf-organize-select v-model:value="child.fieldValue" allow-clear @change="(val, data) => onConditionOrganizeChange(child, val, data)" />
                </template>
                <template v-else-if="child.jnpfKey === 'roleSelect'">
                  <jnpf-role-select v-model:value="child.fieldValue" allow-clear @change="(val, data) => onConditionObjChange(child, val, data)" />
                </template>
                <template v-else-if="child.jnpfKey === 'groupSelect'">
                  <jnpf-group-select v-model:value="child.fieldValue" allow-clear @change="(val, data) => onConditionObjChange(child, val, data)" />
                </template>
                <template v-else-if="['posSelect', 'currPosition'].includes(child.jnpfKey)">
                  <jnpf-pos-select v-model:value="child.fieldValue" allow-clear @change="(val, data) => onConditionOrganizeChange(child, val, data)" />
                </template>
                <template v-else-if="['userSelect', 'createUser', 'modifyUser'].includes(child.jnpfKey)">
                  <jnpf-user-select v-model:value="child.fieldValue" has-sys allow-clear @change="(val, data) => onConditionObjChange(child, val, data)" />
                </template>
                <template v-else-if="child.jnpfKey === 'usersSelect'">
                  <jnpf-users-select v-model:value="child.fieldValue" allow-clear @change="(val, data) => onConditionOrganizeChange(child, val, data)" />
                </template>
                <template v-else-if="child.jnpfKey === 'areaSelect'">
                  <jnpf-area-select
                    v-model:value="child.fieldValue"
                    :level="child.level"
                    allow-clear
                    @change="(val, data) => onConditionListChange(child, val, data)" />
                </template>
                <template v-else>
                  <a-select
                    v-if="['in', 'notIn'].includes(child.symbol)"
                    placeholder="请输入"
                    v-model:value="child.fieldValue"
                    allow-clear
                    mode="tags"
                    :open="false"
                    :disabled="child.disabled" />
                  <a-input v-else v-model:value="child.fieldValue" placeholder="请输入" allow-clear :disabled="child.disabled" />
                </template>
              </div>
              <jnpf-select
                v-model:value="child.fieldValue"
                :options="getSystemFieldOptions"
                :field-names="{ label: 'label', options: 'options1' }"
                allow-clear
                class="!w-[204px]"
                v-else-if="child.fieldValueType === 3" />
              <jnpf-select
                v-model:value="child.fieldValue"
                :options="getParameterList"
                :field-names="{ label: 'fieldName', value: 'fieldName', options: 'options1' }"
                allow-clear
                @change="(val, data) => onConfigurationChange(child, val, data)"
                v-else-if="child.fieldValueType === 4" />
            </a-col>
            <a-col :span="1" class="text-center">
              <i class="icon-ym icon-ym-btn-clearn" @click="delItem(index, childIndex)"></i>
            </a-col>
          </a-row>
          <span class="link-text inline-block" @click="addItem(index)"><i class="icon-ym icon-ym-btn-add mr-[4px] text-[14px]"></i>添加条件</span>
        </div>
      </div>
      <span class="link-text inline-block" @click="addGroup()"><i class="icon-ym icon-ym-btn-add mr-[4px] text-[14px]"></i>添加条件组</span>
    </div>
  </BasicModal>
  <FormulaModal @register="registerFormulaModal" @confirm="updateFormula" />
</template>
