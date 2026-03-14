<script lang="ts" setup>
import { computed, inject, onMounted, ref, unref } from 'vue';

import { useMessage } from '@jnpf/hooks';
import { useModal } from '@jnpf/ui/modal';

import draggable from 'vuedraggable';

import { getConfigData, getShareSelector } from '#/api/onlineDev/visualDev';

import { useDynamic } from '../../hooks/useDynamic';
import RuleModal from './RuleModal.vue';

defineOptions({ inheritAttrs: false });
const props = defineProps(['activeData']);
const emit = defineEmits(['relationChange']);
const { createMessage } = useMessage();
const [registerModal, { openModal }] = useModal();
const { formFieldsSelectOptions } = useDynamic(props.activeData);

const getShowType: (() => string | undefined) | undefined = inject('getShowType');
const showType = computed(() => (getShowType as () => string | undefined)());

const popupTypeOptions = [
  { id: 'dialog', fullName: '居中弹窗' },
  { id: 'drawer', fullName: '右侧弹窗' },
];
const popupWidthOptions = ['600px', '800px', '1000px', '40%', '50%', '60%', '70%', '80%'];
const pageSizeOptions = [
  { id: 20, fullName: '20条' },
  { id: 50, fullName: '50条' },
  { id: 80, fullName: '80条' },
  { id: 100, fullName: '100条' },
];
const queryOptions = [
  { id: 0, fullName: '简易查询' },
  { id: 1, fullName: '全字段查询' },
];
const treeData = ref([]);
const fieldOptions = ref<any[]>([]);
const fieldOptions1 = ref<any[]>([]);
const propsValueOptions = ref<any[]>([]);

function onModeIdChange(val) {
  props.activeData.relationField = '';
  props.activeData.__config__.transferList = [];
  props.activeData.extraOptions = [];
  props.activeData.columnOptions = [];
  props.activeData.propsValue = undefined;
  emit('relationChange', props.activeData.__vModel__);
  if (!val) {
    fieldOptions.value = [];
    fieldOptions1.value = [];
    propsValueOptions.value = [];
    return;
  }
  getFieldOptions();
}
function getFieldOptions() {
  if (!props.activeData.modelId) return;
  getConfigData(props.activeData.modelId).then((res) => {
    const { formData, propsValueList } = res.data;
    let fieldList: any = [];
    let formJson: any = {};
    if (formData) formJson = JSON.parse(formData);
    fieldList = formJson.fields || [];
    const list: any[] = transformFieldList(fieldList);
    fieldOptions.value = list;
    fieldOptions1.value = list.filter((o) => !o.id.includes('-'));
    propsValueOptions.value = propsValueList || [];
    !props.activeData.propsValue && (props.activeData.propsValue = propsValueOptions.value[0]?.field);
  });
}
function transformFieldList(formFieldList) {
  const list: any[] = [];
  const loop = (data, parent?) => {
    if (!data) return;
    if (data.__vModel__ && data.__config__.jnpfKey !== 'table') {
      const isTableChild = parent && parent.__config__ && parent.__config__.jnpfKey === 'table';
      const item = {
        id: isTableChild ? `${parent.__vModel__}-${data.__vModel__}` : data.__vModel__,
        fullName: isTableChild ? `${parent.__config__.label}-${data.__config__.label}` : data.__config__.label,
      };
      list.push(item);
    }
    if (Array.isArray(data)) data.forEach((d) => loop(d, parent));
    if (data.__config__ && data.__config__.children && Array.isArray(data.__config__.children)) {
      loop(data.__config__.children, data);
    }
  };
  loop(formFieldList);
  return list;
}
function visibleChange(val) {
  if (!val) return;
  if (!props.activeData.modelId) createMessage.warning('请先选择关联功能');
}
function onChange(val, item) {
  const list = fieldOptions.value.filter((o) => o.id === val) || [];
  if (!list.length) return;
  const active = list[0];
  item.label = active.fullName;
}
function addExtraItem() {
  if (!props.activeData.extraOptions) props.activeData.extraOptions = [];
  props.activeData.extraOptions.push({
    value: '',
    label: '',
  });
}
function addSelectItem() {
  props.activeData.columnOptions.push({
    value: '',
    label: '',
  });
}
function getFeatureList() {
  getShareSelector().then((res) => {
    treeData.value = res.data.list;
  });
}
function handleTransferRules() {
  if (!props.activeData.modelId) return createMessage.warning('请先选择关联功能');
  openModal(true, {
    transferList: props.activeData.__config__.transferList,
    fieldOptions: fieldOptions.value,
    formFieldsOptions: unref(formFieldsSelectOptions).filter((o) => isSameSource(o)),
  });
}
function isSameSource(data) {
  const isSubTable = props.activeData.__config__.isSubTable;
  if (isSubTable) return data.__config__.isSubTable && props.activeData.__config__.parentVModel === data.__config__.parentVModel;
  return !data.__config__.isSubTable;
}
function onRuleChange(data) {
  props.activeData.__config__.transferList = data;
}

onMounted(() => {
  getFeatureList();
  getFieldOptions();
});
</script>
<template>
  <a-form-item label="弹窗标题">
    <a-input v-model:value="activeData.popupTitle" placeholder="请输入" />
  </a-form-item>
  <a-form-item label="弹窗类型" v-if="showType === 'pc'">
    <jnpf-select v-model:value="activeData.popupType" placeholder="请选择" :options="popupTypeOptions" />
  </a-form-item>
  <a-form-item label="弹窗宽度" v-if="showType === 'pc'">
    <a-select v-model:value="activeData.popupWidth" placeholder="请选择">
      <a-select-option v-for="item in popupWidthOptions" :key="item" :value="item">{{ item }}</a-select-option>
    </a-select>
  </a-form-item>
  <a-form-item label="关联功能">
    <JnpfTreeSelect v-model:value="activeData.modelId" :options="treeData" placeholder="请选择" last-level allow-clear @change="onModeIdChange" />
  </a-form-item>
  <a-form-item>
    <template #label>存储字段<BasicHelp text="请选择具有唯一性、稳定性的字段" /></template>
    <jnpf-select
      v-model:value="activeData.propsValue"
      placeholder="请选择"
      :options="propsValueOptions"
      :field-names="{ value: 'field', label: 'fieldName' }"
      show-search
      @dropdown-visible-change="visibleChange" />
  </a-form-item>
  <a-form-item label="回显字段">
    <jnpf-select v-model:value="activeData.relationField" placeholder="请选择" :options="fieldOptions1" show-search @dropdown-visible-change="visibleChange" />
  </a-form-item>
  <a-form-item>
    <template #label>填充字段<BasicHelp text="选择数据后，将关联表单的字段值填充到当前表单字段，不支持代码生成。" /></template>
    <a-button block @click="handleTransferRules()">{{ activeData.__config__.transferList?.length ? '编辑填充规则' : '填充规则配置' }}</a-button>
  </a-form-item>
  <a-divider v-if="!activeData.__config__.isSubTable">显示字段</a-divider>
  <div class="options-list" v-if="!activeData.__config__.isSubTable">
    <draggable v-model="activeData.extraOptions" :animation="300" group="extraItem" handle=".option-drag" item-key="uuid">
      <template #item="{ element, index }">
        <div class="select-item">
          <div class="select-line-icon option-drag">
            <i class="icon-ym icon-ym-darg"></i>
          </div>
          <jnpf-select
            v-model:value="element.value"
            placeholder="请选择"
            :options="fieldOptions"
            show-search
            @dropdown-visible-change="visibleChange"
            @change="onChange($event, element)" />
          <div class="close-btn select-line-icon" @click="activeData.extraOptions.splice(index, 1)">
            <i class="icon-ym icon-ym-btn-clearn"></i>
          </div>
        </div>
      </template>
    </draggable>
    <div class="add-btn">
      <a-button type="link" pre-icon="icon-ym icon-ym-btn-add" @click="addExtraItem">添加字段</a-button>
    </div>
  </div>
  <a-divider>列表字段</a-divider>
  <div class="options-list">
    <draggable v-model="activeData.columnOptions" :animation="300" group="selectItem" handle=".option-drag" item-key="uuid">
      <template #item="{ element, index }">
        <div class="select-item">
          <div class="select-line-icon option-drag">
            <i class="icon-ym icon-ym-darg"></i>
          </div>
          <jnpf-select
            v-model:value="element.value"
            placeholder="请选择"
            :options="fieldOptions1"
            show-search
            @dropdown-visible-change="visibleChange"
            @change="onChange($event, element)" />
          <div class="close-btn select-line-icon" @click="activeData.columnOptions.splice(index, 1)">
            <i class="icon-ym icon-ym-btn-clearn"></i>
          </div>
        </div>
      </template>
    </draggable>
    <div class="add-btn">
      <a-button type="link" pre-icon="icon-ym icon-ym-btn-add" @click="addSelectItem">添加字段</a-button>
    </div>
  </div>
  <a-divider>列表分页</a-divider>
  <a-form-item label="分页设置">
    <a-switch v-model:checked="activeData.hasPage" />
  </a-form-item>
  <a-form-item label="分页条数" v-if="activeData.hasPage">
    <jnpf-radio v-model:value="activeData.pageSize" :options="pageSizeOptions" option-type="button" button-style="solid" class="right-radio" />
  </a-form-item>
  <a-form-item>
    <template #label>
      查询设置<BasicHelp :text="['简易查询：关键词查询只匹配”单行“、”多行“、”数字“、”下拉补全“列表字段;', '全字段查询：关键词查询匹配所有列表字段;']" />
    </template>
    <jnpf-radio v-model:value="activeData.queryType" :options="queryOptions" option-type="button" button-style="solid" class="right-radio" />
  </a-form-item>
  <a-divider />
  <a-form-item label="能否清空">
    <a-switch v-model:checked="activeData.clearable" />
  </a-form-item>
  <RuleModal @register="registerModal" @change="onRuleChange" />
</template>
