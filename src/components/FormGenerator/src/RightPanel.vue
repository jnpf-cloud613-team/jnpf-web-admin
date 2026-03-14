<script lang="ts" setup>
import type { ItemCfg } from './types/genItem';

import { computed, nextTick, onMounted, reactive, ref, toRefs, unref, watch } from 'vue';

import { useAttrs, useMessage } from '@jnpf/hooks';
import { ScrollContainer } from '@jnpf/ui';
import { useModal } from '@jnpf/ui/modal';

import { upperFirst } from 'lodash-es';

import { getPrintDevSelector } from '#/api/system/printDev';
import { getDataModelFieldList } from '#/api/systemData/dataModel';
import { getDictionaryTypeSelector } from '#/api/systemData/dictionary';
import { useGeneratorStore } from '#/store';

import FieldModal from './components/FieldModal.vue';
import FormAttrPane from './components/FormAttrPane.vue';
import FormScript from './components/FormScript.vue';
import StylePane from './components/StylePane.vue';
import { inputComponents, layoutComponents, ocrComponents, selectComponents, systemComponents } from './helper/componentMap';
import { noVModelList, ocrList } from './helper/config';
import { layoutList, orgList, systemList } from './helper/rightPanel';
import * as RightComp from './rightComponents';

defineOptions({ inheritAttrs: false });
const props = defineProps(['activeData', 'formConf', 'drawingList', 'formInfo', 'dbType']);
defineExpose({ setTabActiveKey });
const attrs = useAttrs({ excludeDefaultKeys: false });
const storageTypeOptions = [
  { id: 0, fullName: '展示数据' },
  { id: 1, fullName: '存储数据' },
];
const VNodes = (_, { attrs }) => attrs.vnodes;
const generatorStore = useGeneratorStore();
const { createMessage } = useMessage();
const [registerFieldModal, { openModal: openFieldModal }] = useModal();
const [registerScriptModal, { openModal: openScriptModal }] = useModal();
const fieldSelectRef = ref(null);
const childFieldSelectRef = ref(null);
const state = reactive({
  activeKey: 'field',
  fieldOptions: [],
  dictionaryOptions: [],
  printTplOptions: [],
  activeFunc: '',
});
const { activeKey, fieldOptions, printTplOptions } = toRefs(state);
const getBindValue = computed(() => ({ ...props, toggleVmodelCase }));
const config = computed<ItemCfg>(() => unref(props.activeData).__config__);
const jnpfKey = computed(() => unref(props.activeData).__config__?.jnpfKey);
const getCompName = computed(() => {
  const allComps = [...inputComponents, ...selectComponents, ...systemComponents, ...layoutComponents, ...ocrComponents];
  const comp = allComps.filter((o) => o.__config__.jnpfKey === unref(jnpfKey));
  if (!comp.length) return '';
  return comp[0]?.__config__.label;
});
const getRightComp = computed(() => {
  if (!unref(jnpfKey)) return null;
  if (orgList.includes(unref(jnpfKey))) return RightComp.ROrgRight;
  if (unref(jnpfKey) === 'popupTableSelect') return RightComp.RPopupSelect;
  if (ocrList.includes(unref(jnpfKey))) return RightComp.ROcr;
  return RightComp[`R${upperFirst(unref(jnpfKey))}`];
});
const drawingOptions = computed(() => {
  const list: any[] = [];
  const loop = (data, parent?) => {
    if (!data) return;
    if (data.__config__ && data.__config__.jnpfKey !== 'table' && data.__config__.children && Array.isArray(data.__config__.children)) {
      loop(data.__config__.children, data);
    }
    if (Array.isArray(data)) data.forEach((d) => loop(d, parent));
    if (data.__vModel__ && data.__config__.jnpfKey !== 'table') {
      list.push({ id: data.__vModel__, fullName: data.__config__.label });
    }
  };
  loop(unref(props.drawingList));
  return list;
});
const getRightCompBind = computed(() => ({
  activeData: props.activeData,
  dicOptions: state.dictionaryOptions,
  ...unref(attrs),
  drawingOptions: unref(drawingOptions),
  drawingList: props.drawingList,
  formInfo: unref(props.formInfo),
}));
const getHasTable = computed(() => generatorStore.getHasTable);
const getAllTable = computed({
  get() {
    return generatorStore.getAllTable;
  },
  set(val) {
    generatorStore.setAllTable(val);
  },
});
const getSubTable = computed({
  get() {
    return generatorStore.getSubTable;
  },
  set(val) {
    generatorStore.setSubTable(val);
  },
});
const getFormItemList = computed({
  get() {
    return generatorStore.getFormItemList;
  },
  set(val) {
    generatorStore.setFormItemList(val);
  },
});
const getMainTable = computed(() => {
  const allTable = unref(getAllTable);
  const item = allTable.find((o) => o.typeId == '1');
  if (!item || !item.table) return '';
  return item.table;
});
const fieldText = computed(() => {
  return '不能使用【系统自动生成】字段，如：tenantid、id、foreignid、flowid、flowtaskid、deleteuserid、deletetime、deletemark、version、tenant_id、foreign_id、flow_id、flow_task_id、delete_user_id、delete_time、delete_mark、f_tenant_id、f_id、f_foreign_id、f_flow_id、f_flow_task_id、f_delete_user_id、f_delete_time、f_delete_mark、f_version';
});

watch(
  () => unref(props.formConf),
  (val) => {
    if (val.formStyle === 'word-form' && val.labelPosition === 'top') {
      val.labelPosition = 'left';
    }
  },
  { deep: true },
);
watch(
  () => unref(props.activeData),
  (val) => {
    if (!val || !val.__config__) return;
    if (!val.__config__.tableName && val.__config__.jnpfKey !== 'table') {
      val.__config__.tableName = unref(getMainTable);
    }
    setDefaultOptions();
  },
);
function getSubTableField(key) {
  let item: Recordable = {};
  const list = unref(getSubTable).filter((o) => o.table === key);
  if (list.length) {
    item = list[0];
  }
  let arr = [];
  if (item && item.fields) {
    arr = item.fields.filter((o) => o.primaryKey != 1).map((o) => ({ ...o, fullName: o.fieldName ? `${o.field}(${o.fieldName})` : o.field }));
  }
  return arr;
}
function onChildTableFieldChange(val, formId) {
  if (!val) return (props.activeData.__vModel__ = '');
  let boo = false;
  const loop = (list) => {
    for (const e of list) {
      const config = e.__config__;
      if (config.jnpfKey === 'table' && config.tableName === props.activeData.__config__.relationTable) {
        for (let j = 0; j < config.children.length; j++) {
          const child = config.children[j];
          if (child.__vModel__ === val && child.__config__.formId !== formId) {
            boo = true;
            break;
          }
        }
      }
      if (config && config.jnpfKey != 'table' && config.children && Array.isArray(config.children)) {
        loop(config.children);
      }
    }
  };
  loop(unref(props.drawingList));
  if (boo) {
    createMessage.warning(`子表字段【${val}】已存在,请重新选择!`);
    props.activeData.__vModel__ = undefined;
    nextTick(() => {
      props.activeData.__vModel__ = '';
    });
    return;
  }
  const options: any[] = getSubTableField(props.activeData.__config__.relationTable);
  const item = options.find((o) => o.field == val);
  if (!item || !item.fieldName) return;
  props.activeData.__config__.label = item.fieldName;
}
function onFieldChange(val, formId) {
  if (!val) return (props.activeData.__vModel__ = '');
  let boo = false;
  const loop = (list) => {
    for (const e of list) {
      const config = e.__config__;
      if (e.__vModel__ === val && e.__config__.formId !== formId) {
        boo = true;
        break;
      }
      if (config && config.jnpfKey != 'table' && config.children && Array.isArray(config.children)) {
        loop(config.children);
      }
    }
  };
  loop(unref(props.drawingList));
  if (boo) {
    createMessage.warning(`字段【${val}】已存在,请重新选择!`);
    props.activeData.__vModel__ = undefined;
    nextTick(() => {
      props.activeData.__vModel__ = '';
    });
    return;
  }
  const item = (state.fieldOptions as any[]).find((o) => o.realField == val);
  if (!item || !item.fieldName) return;
  props.activeData.__config__.label = item.fieldName;
}
function onInputFieldChange(val, formId, parentVModel) {
  if (!val) return;
  // eslint-disable-next-line regexp/no-unused-capturing-group
  const RegExp = /(^_([a-z0-9]_?)*$)|(^[a-z](_?[a-z0-9])*_?$)/i;
  if (!RegExp.test(val)) {
    createMessage.warning(`请输入正确的字段`);
    return;
  }
  let boo = false;
  let childBoo = false;
  if (parentVModel) {
    const loop = (data, parent?) => {
      if (!data) return;
      if (data.__config__ && data.__config__.children && Array.isArray(data.__config__.children)) {
        loop(data.__config__.children, data);
      }
      if (Array.isArray(data)) data.forEach((d) => loop(d, parent));
      if (
        parent?.__config__?.jnpfKey == 'table' &&
        data.__vModel__ &&
        data.__vModel__.toLowerCase() === val.toLowerCase() &&
        data.__config__.formId !== formId &&
        data.__config__.parentVModel === parentVModel
      ) {
        childBoo = true;
      }
    };
    loop(unref(props.drawingList));
  } else {
    const loop = (data, parent?) => {
      if (!data) return;
      if (data.__config__?.jnpfKey !== 'table' && data.__config__?.children && Array.isArray(data.__config__.children)) {
        loop(data.__config__.children, data);
      }
      if (Array.isArray(data)) data.forEach((d) => loop(d, parent));
      if (data.__vModel__ && data.__vModel__.toLowerCase() === val.toLowerCase() && data.__config__.formId !== formId) {
        boo = true;
      }
    };
    loop(unref(props.drawingList));
  }
  if (boo) {
    createMessage.warning(`字段【${val}】已存在,请重新输入!`);
    props.activeData.__vModel__ = '';
    return;
  }
  if (childBoo) {
    createMessage.warning(`子表字段【${val}】已存在,请重新输入!`);
    props.activeData.__vModel__ = '';
    return;
  }
  props.activeData.__vModel__ = toggleVmodelCase(val);
}
function toggleVmodelCase(str) {
  const dbType = props.dbType || '';
  if (dbType.toLowerCase() === 'Oracle'.toLowerCase() || dbType.toLowerCase() === 'DM'.toLowerCase()) {
    return str.toUpperCase();
  }
  if (dbType.toLowerCase() === 'PostgreSQL'.toLowerCase() || dbType.toLowerCase() === 'KingBaseES'.toLowerCase()) {
    return str.toLowerCase();
  }
  return str;
}
function onStorageChange(val) {
  if (val == 0) {
    props.activeData.__vModel__ = '';
    props.activeData.__config__.noShow = false;
  } else {
    if (unref(getHasTable)) {
      if (props.activeData.__config__.isSubTable && !props.activeData.__config__.relationTable) {
        const loop = (data, parent?) => {
          if (!data) return;
          if (data.__config__ && data.__config__.jnpfKey !== 'table' && data.__config__.children && Array.isArray(data.__config__.children)) {
            loop(data.__config__.children, data);
          }
          if (Array.isArray(data)) data.forEach((d) => loop(d, parent));
          if (data.__vModel__ === props.activeData.__config__.parentVModel) {
            props.activeData.__config__.relationTable = data.__config__.tableName;
          }
        };
        loop(unref(props.drawingList));
      }
      setDefaultOptions();
    } else {
      props.activeData.__vModel__ = toggleVmodelCase(
        `${props.activeData.__config__.jnpfKey}Field${props.activeData.__config__.formId.replace('formItem', '')}`,
      );
    }
  }
}
function onTableChange() {
  props.activeData.__vModel__ = '';
  setDefaultOptions();
}
// 设计子表关联子表变化
function onChildTableNameChange(tableName, formId) {
  if (!tableName) return;
  const drawingList = unref(props.drawingList) || [];
  let boo = false;
  const loop = (list) => {
    for (const e of list) {
      const config = e.__config__;
      if (config.jnpfKey === 'table' && config.tableName === tableName && config.formId !== formId) {
        boo = true;
        break;
      }
      if (config && config.jnpfKey != 'table' && config.children && Array.isArray(config.children)) {
        loop(config.children);
      }
    }
  };
  loop(drawingList);
  if (boo) {
    createMessage.warning(`子表【${tableName}】已存在,请重新选择!`);
    props.activeData.__config__.tableName = undefined;
    nextTick(() => {
      props.activeData.__config__.tableName = '';
    });
    return;
  }
  for (let i = 0; i < props.activeData.__config__.children.length; i++) {
    props.activeData.__config__.children[i].__config__.relationTable = tableName;
    props.activeData.__config__.children[i].__vModel__ = '';
  }
}
function onTableNameChange(val) {
  if (val) props.activeData.__config__.tableName = toggleVmodelCase(val);
}
function setDefaultOptions() {
  if (!unref(getHasTable)) return;
  let fieldOptions: any[] = [];
  if ((props.activeData.__vModel__ === undefined && props.activeData.isStorage != 1) || props.activeData.__config__.jnpfKey === 'table') return;
  if (!props.activeData.__config__.tableName || props.activeData.__config__.tableName === unref(getMainTable)) {
    fieldOptions = getFormItemList.value.map((o) => ({ ...o, realField: o.field }));
  } else {
    const list = unref(getAllTable).filter((o) => o.table === props.activeData.__config__.tableName);
    if (list.length) {
      const item = list[0];
      const options = item.fields.map((o) => ({
        ...o,
        realField: `jnpf_${props.activeData.__config__.tableName}_jnpf_${o.field}`,
      }));
      fieldOptions = options;
    } else {
      props.activeData.__config__.tableName = unref(getMainTable);
      fieldOptions = getFormItemList.value.map((o) => ({ ...o, realField: o.field }));
      props.activeData.__vModel__ = '';
    }
  }
  (state.fieldOptions as any[]) = fieldOptions
    .filter((o) => o.primaryKey != 1)
    .map((o) => ({ ...o, fullName: o.fieldName ? `${o.field}(${o.fieldName})` : o.field }));
}
function handleAddField() {
  let tableName = '';
  if (props.activeData.__config__.isSubTable) {
    tableName = props.activeData.__config__.relationTable;
    (unref(childFieldSelectRef) as any)?.getSelectRef().blur();
  } else {
    tableName = props.activeData.__config__.tableName;
    (unref(fieldSelectRef) as any)?.getSelectRef().blur();
  }
  const linkId = props.formInfo.dbLinkId || '0';
  setTimeout(() => {
    openFieldModal(true, { linkId, tableName });
  }, 200);
}
async function updateFieldOptions() {
  let tableName = '';
  tableName = props.activeData.__config__.isSubTable ? props.activeData.__config__.relationTable : props.activeData.__config__.tableName;
  const type = props.formInfo.type;
  const queryType = type == 3 || type == 4 || type == 5 ? '1' : '0';
  const res = await getDataModelFieldList(props.formInfo.dbLinkId, tableName, queryType);
  const fields = res.data.list;
  for (let i = 0; i < getAllTable.value.length; i++) {
    if (getAllTable.value[i].table === tableName) {
      getAllTable.value[i].fields = fields;
      break;
    }
  }
  if (props.activeData.__config__.isSubTable) {
    getSubTable.value = getAllTable.value.filter((o) => o.typeId == '0');
  } else {
    if (props.activeData.__config__.tableName === unref(getMainTable)) getFormItemList.value = fields;
    setDefaultOptions();
  }
}
function getFuncText(key) {
  let text = '';
  switch (key) {
    case 'blur': {
      text = '失去焦点时触发';
      break;
    }
    case 'change': {
      text = '发生变化时触发';
      break;
    }
    case 'click': {
      text = '点击时触发';
      break;
    }
    case 'tabClick': {
      text = '面板点击时触发';
      break;
    }
    default: {
      text = '';
      break;
    }
  }
  return text;
}
function editFunc(funcName) {
  state.activeFunc = funcName;
  openScriptModal(true, { text: props.activeData.on[state.activeFunc] });
}
function updateScript(data) {
  openScriptModal();
  props.activeData.on[state.activeFunc] = data;
}
function getDictionaryType() {
  getDictionaryTypeSelector().then((res) => {
    state.dictionaryOptions = res.data.list.filter((o) => o.children && o.children.length);
  });
}
function getPrintTplList() {
  getPrintDevSelector().then((res) => {
    state.printTplOptions = res.data.list.filter((o) => o.children && o.children.length).map((o) => ({ ...o, hasChildren: true }));
  });
}
function hasTipLabel(jnpfKey) {
  return ![...layoutList, ...systemList].includes(jnpfKey) || ['billRule', 'card', 'table'].includes(jnpfKey);
}
function setTabActiveKey(data) {
  state.activeKey = data;
}

onMounted(() => {
  getDictionaryType();
  getPrintTplList();
  if (!props.activeData || !props.activeData.__config__) return;
  if (!props.activeData.__config__.tableName && props.activeData.__config__.jnpfKey !== 'table') {
    props.activeData.__config__.tableName = unref(getMainTable);
  }
  setDefaultOptions();
});
</script>
<template>
  <div class="right-board common-board">
    <a-tabs v-model:active-key="activeKey" :tab-bar-gutter="14" class="average-tabs">
      <a-tab-pane key="field" tab="组件属性" />
      <a-tab-pane key="style" tab="组件样式" />
      <a-tab-pane key="form" tab="表单属性" v-if="!formInfo.isKit" />
    </a-tabs>
    <div class="field-box" v-if="activeData?.__config__ && activeData.__config__.jnpfKey">
      <ScrollContainer>
        <a-form :colon="false" layout="vertical" v-show="activeKey === 'field'" class="right-board-form">
          <a-form-item label="控件类型" v-if="!['tableGridTr', 'tableGridTd'].includes(activeData.__config__.jnpfKey)">
            <a-input v-model:value="getCompName" disabled />
          </a-form-item>
          <a-form-item label="控件用途" v-if="['calculate', 'dateCalculate'].includes(jnpfKey)">
            <jnpf-select v-model:value="activeData.isStorage" :options="storageTypeOptions" @change="onStorageChange" />
          </a-form-item>
          <div v-if="(activeData.__vModel__ !== undefined && !noVModelList.includes(jnpfKey)) || activeData.isStorage">
            <div v-if="getHasTable">
              <div v-if="!config.isSubTable">
                <a-form-item label="数据库表" v-if="jnpfKey !== 'table'">
                  <jnpf-select
                    v-model:value="activeData.__config__.tableName"
                    placeholder="请选择"
                    show-search
                    :dropdown-match-select-width="false"
                    :options="getAllTable.map((o) => ({ ...o, fullName: o.tableName ? `${o.table}(${o.tableName})` : o.table }))"
                    :field-names="{ value: 'table' }"
                    @change="onTableChange">
                    <template #option="{ fullName, typeId }">
                      <span class="custom-option-left"> {{ fullName }}</span>
                      <span class="custom-option-right">{{ typeId == '1' ? '主表' : '从表' }}</span>
                    </template>
                  </jnpf-select>
                </a-form-item>
                <a-form-item>
                  <template #label>控件字段<BasicHelp :text="fieldText" /></template>
                  <jnpf-input v-model:value="activeData.__vModel__" disabled v-if="jnpfKey === 'table'" />
                  <jnpf-select
                    v-model:value="activeData.__vModel__"
                    ref="fieldSelectRef"
                    placeholder="请输入数据库字段"
                    :options="fieldOptions"
                    :dropdown-match-select-width="false"
                    show-search
                    allow-clear
                    :field-names="{ value: 'realField' }"
                    @change="onFieldChange($event, config.formId)"
                    v-else>
                    <template #dropdownRender="{ menuNode: menu }">
                      <VNodes :vnodes="menu" />
                      <a-divider class="my-[4px]" />
                      <div class="select-item-add" @mousedown="(e) => e.preventDefault()" @click="handleAddField">
                        <a-button type="link" pre-icon="icon-ym icon-ym-btn-add">添加字段</a-button>
                      </div>
                    </template>
                  </jnpf-select>
                </a-form-item>
              </div>
              <div v-else>
                <a-form-item label="数据库表">
                  <jnpf-select
                    v-model:value="activeData.__config__.relationTable"
                    placeholder="请选择"
                    :options="getAllTable.map((o) => ({ ...o, fullName: o.tableName ? `${o.table}(${o.tableName})` : o.table }))"
                    :field-names="{ value: 'table' }"
                    show-search
                    disabled />
                </a-form-item>
                <a-form-item>
                  <template #label>控件字段<BasicHelp :text="fieldText" /></template>
                  <jnpf-select
                    v-model:value="activeData.__vModel__"
                    ref="childFieldSelectRef"
                    placeholder="请输入数据库字段"
                    :options="getSubTableField(config.relationTable)"
                    :dropdown-match-select-width="false"
                    show-search
                    allow-clear
                    :field-names="{ value: 'field' }"
                    @change="onChildTableFieldChange($event, config.formId)">
                    <template #dropdownRender="{ menuNode: menu }">
                      <VNodes :vnodes="menu" />
                      <a-divider class="my-[4px]" />
                      <div class="select-item-add" @mousedown="(e) => e.preventDefault()" @click="handleAddField">
                        <a-button type="link" pre-icon="icon-ym icon-ym-btn-add">添加字段</a-button>
                      </div>
                    </template>
                  </jnpf-select>
                </a-form-item>
              </div>
            </div>
            <div v-else>
              <a-form-item>
                <template #label>控件字段<BasicHelp :text="fieldText" /></template>
                <jnpf-input
                  v-model:value="activeData.__vModel__"
                  placeholder="请输入数据库字段"
                  :disabled="jnpfKey === 'table' || !!formInfo.isKit"
                  @change="onInputFieldChange($event, config.formId, config.parentVModel)" />
              </a-form-item>
            </div>
          </div>
          <a-form-item label="控件标题" v-if="!layoutList.includes(jnpfKey) || jnpfKey === 'table'">
            <jnpf-i18n-input v-model:value="activeData.__config__.label" v-model:i18n="activeData.__config__.labelI18nCode" placeholder="请输入" />
          </a-form-item>
          <a-form-item label="显示标题" v-if="!layoutList.includes(jnpfKey)">
            <a-switch v-model:checked="activeData.__config__.showLabel" />
          </a-form-item>
          <a-form-item label="显示标题" v-if="jnpfKey === 'table'">
            <a-switch v-model:checked="activeData.__config__.showTitle" />
          </a-form-item>
          <a-form-item label="卡片标题" v-if="jnpfKey === 'card'">
            <jnpf-i18n-input v-model:value="activeData.header" v-model:i18n="activeData.headerI18nCode" placeholder="请输入" />
          </a-form-item>
          <a-form-item label="标题提示" v-if="hasTipLabel(jnpfKey)">
            <jnpf-i18n-input v-model:value="activeData.__config__.tipLabel" v-model:i18n="activeData.__config__.tipLabelI18nCode" placeholder="请输入" />
          </a-form-item>
          <a-form-item label="占位提示" v-if="activeData.placeholder !== undefined && !systemList.includes(jnpfKey)">
            <jnpf-i18n-input v-model:value="activeData.placeholder" v-model:i18n="activeData.placeholderI18nCode" placeholder="请输入" />
          </a-form-item>
          <div v-if="jnpfKey === 'table'">
            <a-form-item label="关联子表" v-if="getHasTable">
              <jnpf-select
                v-model:value="activeData.__config__.tableName"
                placeholder="请选择"
                show-search
                :dropdown-match-select-width="false"
                :options="getSubTable.map((o) => ({ ...o, fullName: o.tableName ? `${o.table}(${o.tableName})` : o.table }))"
                :field-names="{ value: 'table' }"
                @change="onChildTableNameChange($event, config.formId)">
                <template #option="{ fullName, typeId }">
                  <span class="custom-option-left"> {{ fullName }}</span>
                  <span class="custom-option-right">{{ typeId == '1' ? '主表' : '从表' }}</span>
                </template>
              </jnpf-select>
            </a-form-item>
            <a-form-item v-if="!getHasTable && !formInfo.isKit">
              <template #label>关联子表<BasicHelp text="发布后，关联子表的数据库表名不支持修改" /></template>
              <jnpf-input v-model:value="activeData.__config__.tableName" placeholder="请输入" allow-clear :maxlength="30" @change="onTableNameChange" />
            </a-form-item>
          </div>
          <component :is="getRightComp" v-bind="getRightCompBind" :key="activeData.__config__.renderKey" />
          <div v-if="![...layoutList, ...noVModelList, 'relationQuery'].includes(jnpfKey) && jnpfKey !== 'input'">
            <a-form-item label="是否禁用" v-if="!systemList.includes(jnpfKey)">
              <a-switch v-model:checked="activeData.disabled" />
            </a-form-item>
            <a-form-item label="是否必填" v-if="!systemList.includes(jnpfKey)">
              <a-switch v-model:checked="activeData.__config__.required" />
            </a-form-item>
            <a-form-item label="是否隐藏">
              <a-switch v-model:checked="activeData.__config__.noShow" />
            </a-form-item>
          </div>
          <a-form-item label="是否隐藏" v-if="['relationFormAttr', 'popupAttr', 'calculate', 'dateCalculate'].includes(jnpfKey) && activeData.isStorage">
            <a-switch v-model:checked="activeData.__config__.noShow" />
          </a-form-item>
          <div v-if="activeData.on">
            <a-divider>脚本事件<BasicHelp text="不支持代码生成" /></a-divider>
            <a-form-item :label="key" v-for="(_value, key) in activeData.on" :key="key">
              <a-button block @click="editFunc(key)">{{ getFuncText(key) }}</a-button>
            </a-form-item>
          </div>
        </a-form>
        <StylePane v-bind="getBindValue" v-show="activeKey === 'style'" />
        <FormAttrPane v-bind="getBindValue" :print-tpl-options="printTplOptions" v-show="activeKey === 'form'" />
      </ScrollContainer>
    </div>
    <FieldModal @register="registerFieldModal" @update-options="updateFieldOptions" />
    <FormScript @register="registerScriptModal" :tree-title="formInfo.fullName" :drawing-list="drawingList" @confirm="updateScript" />
  </div>
</template>
