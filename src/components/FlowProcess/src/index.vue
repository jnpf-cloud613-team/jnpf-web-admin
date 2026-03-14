<script lang="ts" setup>
import { computed, provide, reactive, ref, toRefs, unref } from 'vue';

import {
  bpmnSequenceFlow,
  bpmnSubFlow,
  hasGatewayType,
  triggerTypeChange,
  typeChoose,
  typeConfluence,
  typeEnd,
  typeExclusive,
  typeFree,
  typeGateway,
  typeInclusion,
  typeLaunchFlow,
  typeOutside,
  typeParallel,
  typeProcessing,
  typeSubFlow,
  typeTask,
} from '@jnpf/bpmn/config';
import { NodeUtils, validate } from '@jnpf/bpmn/utils';

import { DoubleLeftOutlined, DoubleRightOutlined } from '@ant-design/icons-vue';

import { $t } from '#/locales';

import ProcessMain from './Main.vue';
import PropPanel from './propPanel/index.vue';

const props = defineProps(['flowInfo', 'flowState', 'versionList', 'type' /* 0：bpmn 1：自研*/]);

const emit = defineEmits(['addVersion']);

interface State {
  loading: boolean;
  flowList: any[];
  activeConf: any;
  defaultData: any;
  formFieldList: any;
  errorList: any[];
  isAdvanced: boolean;
}
defineExpose({ getData, handleSelectNode, destroyBpmn });
const bpmnContainer: any = ref(null);
const state = reactive<State>({
  loading: false,
  flowList: [],
  activeConf: {},
  defaultData: {},
  formFieldList: [],
  errorList: [],
  isAdvanced: true,
});
const { loading, isAdvanced } = toRefs(state);

const getBpmn = computed(() => unref(bpmnContainer)?.getBpmn());
const getElement = computed(() => unref(bpmnContainer)?.getElement());
const getBindValue = computed(() => ({ ...props, element: unref(getElement), bpmn: unref(getBpmn) }));

provide('bpmn', () => unref(getBpmn));

async function getData() {
  handleVerificationConnect(); // 校验所有的连线是否存在bpmn2:conditionExpression 标签
  return new Promise((resolve) => {
    state.errorList = [];
    const root = unref(getBpmn).get('canvas').getRootElement();
    const registry = unref(getBpmn).get('elementRegistry');
    // 对元素的校验
    const res = validate(registry, root, props);
    if (res) {
      const element = res.element;
      // 没有节点
      if (!element) setErrorList(res.message);
      // 节点验证
      if (element?.length) element.map((item: any) => setErrorList(item.error));
    }
    // 流程自定义校验
    const saveXMLPromise = unref(getBpmn).saveXML({ format: true });
    saveXMLPromise.then((data: any) => {
      if (data) {
        const jnpfData = unref(getBpmn).get('jnpfData');
        let node: any = {};
        const allElement = new Set(
          unref(getBpmn)
            .get('elementRegistry')
            .filter((o: any) => o.type != 'bpmn:Process')
            .map((o: any) => o.id),
        );
        Object.keys(jnpfData.data).map(async (key) => {
          const item = jnpfData.data[key];
          // 全局属性规则验证
          if (key === 'global') {
            if (props.type != 2) {
              if (item.errorRule == 2 && !item.errorRuleUser.length) setErrorList('请选择异常处理人', 'global', '全局属性');
              if (item.fileConfig.on && !item.fileConfig.templateId) setErrorList('请选择归档模板', 'global', '全局属性');
              let connectList = unref(getBpmn)
                .get('elementRegistry')
                .getAll()
                ?.filter((element) => element.type === bpmnSequenceFlow);
              if (props.type === 1)
                connectList = connectList.filter((element) => !hasGatewayType.has(element.target?.wnType) && element.source?.wnType != typeConfluence); // 简流过滤xml自动删除掉的网关对应的线条。
              item.connectList = connectList.map((obj) => obj.id);
            }
            node[key] = item;
          }
          if (allElement.has(key)) {
            const element = unref(getBpmn).get('elementRegistry').get(item.nodeId);
            const title = item.nodeName || `${key}`;
            const ignoreList = [typeGateway, typeConfluence, typeInclusion, typeExclusive, typeParallel, typeChoose, typeEnd, typeFree];
            if (!item.nodeName && !ignoreList.includes(item?.type) && props.type != 3) setErrorList('节点名称不能为空', key, title);
            if (item.divideRule === 'choose') {
              const hasSubFlowChildren = element.outgoing.some((connect) => connect.target.wnType === bpmnSubFlow);
              if (hasSubFlowChildren) setErrorList('分流规则-选择分支配置不能选择子流程', key, title);
            }
            if (item.type == 'start' && props.type != 2) {
              if (!item.formId) setErrorList('请选择流程表单', key, title);
              if (item.printConfig?.on) {
                if (!item.printConfig?.printIds?.length) setErrorList('请选择打印模板', key, title);
                if (item.printConfig?.conditionType == 4 && !item.printConfig?.conditions?.length) setErrorList('请设置打印条件', key, title);
              }
            } else if ([typeProcessing, typeTask].includes(item.type) && props.type != 3) {
              if (item.assigneeType == 6 && !item?.approvers?.length) setErrorList('请设置审批人', key, title);
              if (item.assigneeType == 4 && !item.formField) setErrorList('请选择表单字段', key, title);
              if (item.assigneeType == 5 && !item.approverNodeId) setErrorList('请选择节点', key, title);
              if (item.assigneeType == 9 && !item.interfaceConfig?.interfaceId) setErrorList('请选择数据接口', key, title);
              if (
                item.overTimeConfig?.on === 1 &&
                item.overTimeConfig?.overAutoTransfer &&
                item.overTimeConfig?.overTimeType == 6 &&
                !item?.overTimeConfig.reApprovers
              )
                setErrorList('请设置转审人', key, `${title}【超时设置】`);
              if (
                item.overTimeConfig?.on === 1 &&
                item.overTimeConfig?.overAutoTransfer &&
                item.overTimeConfig?.overTimeType == 9 &&
                !item.overTimeConfig?.interfaceId
              )
                setErrorList('请选择超时数据接口', key, `${title}【超时设置】`);
              if (item.hasAutoApprover) {
                if (!item.autoAuditRule?.conditions?.length) setErrorList('请选择同意规则配置', key, title);
                if (!item.autoRejectRule?.conditions?.length) setErrorList('请选择拒绝规则配置', key, title);
              }
              if (item.printConfig?.on) {
                if (!item.printConfig?.printIds?.length) setErrorList('请选择打印模板', key, title);
                if (item.printConfig?.conditionType == 4 && !item.printConfig?.conditions?.length) setErrorList('请设置打印条件', key, title);
              }
              if (item.hasApprovalField && !item.approvalField?.length) setErrorList('请选择拓展字段', key, title);
              // 【子流程】和【外部节点】后的【审批节点】审批起点不能选上一个为审批人。
              if (item.approversConfig?.start === 2 && element?.incoming?.some((o) => [typeOutside, typeSubFlow].includes(o.source.wnType)))
                setErrorList('请重新设置审批起点', key, title);
              if (item.approverType == 2 && element?.incoming?.some((o) => [typeOutside, typeSubFlow].includes(o.source.wnType)))
                setErrorList('请重新选择责任人', key, title);
              if (item.isCandidates && element?.incoming?.some((o) => [typeOutside].includes(o.source.wnType))) {
                item.isCandidates = false;
              }
            } else if (item.type == 'subFlow') {
              if (item.assigneeType == 6 && !item?.approvers?.length) setErrorList('请设置审批人', key, title);
              if (item.assigneeType == 4 && !item.formField && item.subFlowLaunchPermission == 1) setErrorList('请选择表单字段', key, title);
              if (item.assigneeType == 5 && !item.approverNodeId) setErrorList('请选择节点', key, title);
              if (item.assigneeType == 9 && !item.interfaceConfig?.interfaceId) setErrorList('请选择数据接口', key, title);
              if (!item.flowId) setErrorList('请选择子流程表单', key, title);
            } else if (item.type == 'outside') {
              if (!item.formFieldList?.length) setErrorList('请设置接口字段', key, title);
              formFieldListExist(item.formFieldList, key, title);
              if (!item.formId) setErrorList('请选择数据接口', key, title);
            } else if (item.type == 'connect') {
              conditionsExist(item.conditions, key, title);
            } else if (item.type == 'trigger' || item.type == 'eventTrigger') {
              if (!item.formId) setErrorList('请选择触发表单', key, title);
              if (item.triggerEvent == 2 && !item.actionList?.length) setErrorList('请选择审批动作', key, title);
              if (item.isAsync === 1 && hasNextSyncNode(item)) setErrorList('发起审批为同步时，触发节点不可设置为异步', key, title);
              conditionsExist(item.ruleList, key, title);
            } else if (item.type == 'timeTrigger') {
              if (!item.startTime) setErrorList('请选择触发开始时间', key, title);
              if (!item.cron) setErrorList('请设置Cron表达式', key, title);
              if (item.endTimeType == 2 && !item.endTime) setErrorList('请选择触发结束时间', key, title);
            } else if (item.type == 'noticeTrigger') {
              if (!item.noticeId) setErrorList('请选择通知模板', key, title);
            } else if (item.type == 'webhookTrigger') {
              if (!item.webhookUrl) setErrorList('webhook URL未生成', key, title);
              if (!item.formFieldList?.length) setErrorList('请设置接口字段', key, title);
              formFieldListExist(item.formFieldList, key, title);
            } else if (item.type == 'getData') {
              const msg = item.formType == 1 ? '请选择表单' : item.formType == 2 ? '请选择流程' : item.formType == 3 ? '请选择数据接口' : '请选择主表';
              if (!item.formId) setErrorList(msg, key, title);
              if (item.formType == 4 && !item.subTable) setErrorList('请选择子表', key, title);
              conditionsExist(item.ruleList, key, title);
              sortListExist(item.sortList || [], key, title);
              item.formType == 3 && templateJsonExist(item.interfaceTemplateJson || [], key, title);
            } else if (item.type == 'addData' || item.type == 'updateData') {
              if (!item.formId) setErrorList('请选择目标表单', key, title);
              transferListExist(item.transferList, key, title);
              if (!item.ruleList?.length && item.type == 'updateData') setErrorList('请设置更新条件', key, title);
              conditionsExist(item.ruleList, key, title);
            } else if (item.type == 'deleteData') {
              if (item.deleteType === 0) {
                if (!item.formId) setErrorList(item.tableType === 0 ? '请选择表单' : '请选择主表', key, title);
                if (!item.subTable && item.tableType === 1) setErrorList('请选择子表', key, title);
                conditionsExist(item.ruleList, key, title);
              } else {
                if (!item.formId) setErrorList('请选择表单', key, title);
                if (!item.dataSourceForm) setErrorList('请选择数据节点', key, title);
                if (!item.ruleList?.length) setErrorList('请设置数据校验', key, title);
                conditionsExist(item.ruleList, key, title);
              }
            } else if (item.type == 'dataInterface') {
              if (!item.formId) setErrorList('请选择执行数据接口', key, title);
              templateJsonExist(item.templateJson || [], key, title);
            } else if (item.type == 'message') {
              if (!item.msgUserIds?.length) setErrorList('请选择接收人', key, title);
              if (!item.msgId) setErrorList('请选择发送配置', key, title);
            } else if (item.type == 'launchFlow') {
              if (!item.flowId) setErrorList('请选择发起流程', key, title);
              transferListExist(item.transferList, key, title);
              if (item.assigneeType == 6 && !item.initiator?.length) setErrorList('请选择发起人', key, title);
              if (item.assigneeType == 4 && !item.formField) setErrorList('请选择发起人', key, title);
            } else if (item.type == 'schedule') {
              if (!item.title) setErrorList('标题不能为空', key, title);
              if (!item.creatorUserId) setErrorList('创建人不能为空', key, title);
              if (!item.startDay || (!item.allDay && !item.startTime)) setErrorList('开始时间不能为空', key, title);
              if ((item.allDay && !item.endDay) || (!item.allDay && item.duration == -1 && !item.endTime)) setErrorList('结束时间不能为空', key, title);
              if (item.reminderTime !== -2 && item.reminderType == 2 && !item.send) setErrorList('发送配置不能为空', key, title);
            } else if (hasGatewayType.has(item.type)) {
              const element = unref(getBpmn).get('elementRegistry').get(item.nodeId);
              item.type = element.wnType;
            }
            if (item.type == 'outside') {
              const element = unref(getBpmn).get('elementRegistry').get(item.nodeId);
              const newOutsideOptions: any = {};
              let isError = false;
              const prevList = await getPrevNodeOptions(element.incoming);
              prevList?.length &&
                prevList.map((o) => {
                  if (item.outsideOptions[o.id]) newOutsideOptions[o.id] = item.outsideOptions[o.id];
                  else isError = true;
                  return o;
                });
              item.outsideOptions = newOutsideOptions;
              if (Object.keys(newOutsideOptions).length === 0) {
                isError = true;
              } else {
                let hasDataValue = false;
                Object.values(newOutsideOptions).map((list: any) => {
                  list.map((o) => {
                    if (!o.relationField && o.sourceType != 3) hasDataValue = true;
                    return o;
                  });
                  return list;
                });
                if (hasDataValue) setErrorList('参数值不能为空', key, title);
              }
              if (isError) setErrorList('外部节点连线发生变更，请重新确认', key, title);
            }
            // 校验分流规则是选择分支，则必须有两个以上分支
            if (item.divideRule === typeChoose && props.type === 0) {
              const element = unref(getBpmn).get('elementRegistry').get(item.nodeId);
              const newOutgoing: any = [];
              element.outgoing.forEach((connect) => {
                if (!triggerTypeChange[connect.target.wnType]) {
                  newOutgoing.push(connect);
                }
              });
              if (newOutgoing.length < 2) setErrorList('选择分支节点至少设置2条分支', key, title);
            }

            node[key] = item;
          }
          return key;
        });
        let query: any = {};
        if (props.type === 1) node = handleGatewayTypeSettings(node);
        const flowXml = props.type == 1 ? encodeURIComponent(data.xml) : handleAutoCreateGateWay(data, jnpfData);
        if (!state.errorList?.length) {
          query = { flowXml, flowNodes: node };
          if (props.type === 3 && query.flowNodes) {
            Object.values(query.flowNodes).forEach((i: any) => {
              if (i?.type === typeFree) {
                i.type = typeTask;
              }
            });
          }
        }
        resolve({ errorList: state.errorList, data: query });
      }
    });
  });
}
/**
 * 设置验证的数组errorList
 * @param errorInfo 异常消息
 * @param id 节点id
 * @param title 节点名称+节点id
 */
function setErrorList(errorInfo, id = '', title = '流程建模') {
  state.errorList.push({ errorInfo, id, title });
}

/**
 * 选中节点
 * @param elementId 节点id
 */
function handleSelectNode(elementId) {
  const elementRegistry: any = unref(getBpmn).get('elementRegistry');
  const selection: any = unref(getBpmn).get('selection');
  const element = elementRegistry.get(elementId);
  selection.select(element);
}
/**
 * 自动生成网关
 * @param data 节点id
 */
function handleAutoCreateGateWay(data: any, jnpfData: any) {
  const elementRegistry = unref(getBpmn).get('elementRegistry');
  return NodeUtils.autoCreateGateWay(data.xml, elementRegistry, jnpfData);
}
/**
 * 校验连线
 */
function handleVerificationConnect() {
  const bpmn = unref(getBpmn);
  return NodeUtils.verificationConnect(bpmn);
}
function handleGatewayTypeSettings(node: any) {
  return NodeUtils.gatewayTypeSettings(unref(getBpmn), node);
}
function handleAddVersion() {
  emit('addVersion');
}
// 条件组校验
function conditionsExist(conditions, key, title) {
  if (conditions?.length) {
    outer: for (const e of conditions) {
      for (let j = 0; j < e.groups.length; j++) {
        const child = e.groups[j];
        if (!child.field || !child.symbol || (['in', 'notIn'].includes(child.symbol) && (child.fieldValue?.length < 1 || !child.fieldValue))) {
          setErrorList('请完善条件组数据', key, title);
          break outer;
        }
      }
    }
  }
}
// 字段验证
function formFieldListExist(list, key, title) {
  for (const [i, e] of list.entries()) {
    if (!e.id) setErrorList(`第${i + 1}行字段不能为空`, key, title);
    if (!e.fullName) setErrorList(`第${i + 1}行字段说明不能为空`, key, title);
  }
}
// 排序字段验证
function sortListExist(list, key, title) {
  for (const [i, e] of list.entries()) {
    if (!e.field) setErrorList(`第${i + 1}行排序字段不能为空`, key, title);
  }
}
// 字段验证
function transferListExist(list, key, title) {
  if (!list?.length) return setErrorList('请至少设置一个字段', key, title);
  for (const [i, e] of list.entries()) {
    if (!e.targetField) setErrorList(`第${i + 1}行目标表单字段不能为空`, key, title);
    if (!e.sourceValue) setErrorList(`第${i + 1}行数据源字段不能为空`, key, title);
  }
}
// 参数设置验证
function templateJsonExist(list, key, title) {
  for (const e of list) {
    if (e.sourceType == 1 && !e.relationField) setErrorList(`参数${e.field}字段不能为空`, key, title);
    if (!!e.required && e.sourceType == 2 && !e.relationField) setErrorList(`参数${e.field}不能为空`, key, title);
  }
}
function destroyBpmn() {
  unref(getBpmn)?.destroy();
}
function getPrevNodeOptions(incoming) {
  const jnpfData: any = unref(getBpmn).get('jnpfData');
  const elementRegistry = unref(getBpmn).get('elementRegistry');
  const prevNodeList: any = [];
  const getPrevNodeList = (list) => {
    for (const element of list) {
      const id = element.businessObject.sourceRef.id;
      const fullName = jnpfData.getValue(id, 'nodeName');
      let formId = jnpfData.getValue(id, 'formId');
      const type = jnpfData.getValue(id, 'type');
      if (['confluence', 'gateway', 'subFlow'].includes(type) || hasGatewayType.has(type)) {
        const subFlowElement = elementRegistry.get(id);
        getPrevNodeList(subFlowElement?.incoming || []);
      } else {
        if (type === 'outside') formId = jnpfData.getValue(id, 'nodeId');
        prevNodeList.push({ fullName, id, type, formId: formId || id });
      }
    }
  };
  getPrevNodeList(incoming || []);
  return prevNodeList;
}

function hasNextSyncNode(item) {
  const jnpfData: any = unref(getBpmn).get('jnpfData');
  const elementRegistry = unref(getBpmn).get('elementRegistry');
  const triggerNode = elementRegistry.get(item.nodeId);
  return elementRegistry
    .getAll()
    ?.find(
      (element) =>
        element.businessObject.$attrs?.customGroupId === triggerNode?.businessObject?.$attrs?.customGroupId &&
        element.wnType === typeLaunchFlow &&
        jnpfData.data[element.id]?.isAsync === 0,
    );
}
</script>
<template>
  <div class="jnpf-basic-process" v-loading="loading">
    <ProcessMain ref="bpmnContainer" v-bind="getBindValue" @add-version="handleAddVersion" />
    <div class="right-container" :class="{ open: isAdvanced }">
      <a-tooltip placement="left" :title="isAdvanced ? $t('component.form.fold') : $t('component.form.unfold')" :key="isAdvanced">
        <div class="toggle-btn" @click="isAdvanced = !isAdvanced">
          <DoubleRightOutlined v-if="isAdvanced" />
          <DoubleLeftOutlined v-else />
        </div>
      </a-tooltip>
      <PropPanel v-bind="getBindValue" />
    </div>
  </div>
</template>
