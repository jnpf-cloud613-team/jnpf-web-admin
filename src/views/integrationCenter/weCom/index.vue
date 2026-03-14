<script lang="ts" setup>
import { onMounted, reactive, toRefs } from 'vue';

import { useMessage } from '@jnpf/hooks';
import { useModal } from '@jnpf/ui/modal';

import { LoadingOutlined } from '@ant-design/icons-vue';
import dayjs from 'dayjs';

import { getOrganizeSyncList } from '#/api/permission/organize';
import { clearAllSyn, getSocialsConfig, getSynData, testQy, updateSocialsConfig } from '#/api/system/sysConfig';
import { $t } from '#/locales';

import CountModal from '../dingTalk/CountModal.vue';
import SyncModal from '../dingTalk/SyncModal.vue';

interface State {
  baseForm: any;
  btnLoading: boolean;
  testQyLoading: boolean;
  testSyncLoading: boolean;
  eventsColumns: any[];
  resultsColumns: any[];
  eventsList: any[];
  resultsList: any[];
  synData: any;
  orgOptions: any[];
}

defineOptions({ name: 'IntegrationCenterWeCom' });

const state = reactive<State>({
  baseForm: {},
  btnLoading: false,
  testQyLoading: false,
  testSyncLoading: false,
  eventsColumns: [
    { title: '', dataIndex: 'select', width: 50, align: 'center' },
    { title: '触发事件', dataIndex: 'title' },
    { title: '描述', dataIndex: 'desc' },
  ],
  resultsColumns: [
    { title: '同步类型', dataIndex: 'synType' },
    { title: '总数', dataIndex: 'recordTotal' },
    { title: '同步成功数', dataIndex: 'synSuccessCount' },
    { title: '同步失败数', dataIndex: 'synFailCount' },
    { title: '未同步数', dataIndex: 'unSynCount' },
    { title: '同步时间', dataIndex: 'synDate' },
    { title: '操作', dataIndex: 'action', width: 50 },
  ],
  eventsList: [
    { select: false, title: '启用同步组织', desc: '新增、删除、修改组织信息触发同步组织事件' },
    { select: false, title: '启用同步用户', desc: '新增、删除、修改用户信息触发同步用户事件' },
  ],
  resultsList: [
    { recordTotal: '', synDate: '', synFailCount: '', synSuccessCount: '', synType: '组织', unSynCount: '' },
    { recordTotal: '', synDate: '', synFailCount: '', synSuccessCount: '', synType: '用户', unSynCount: '' },
  ],
  synData: {},
  orgOptions: [],
});
const { baseForm, btnLoading, testQyLoading, testSyncLoading, eventsList, eventsColumns, resultsList, resultsColumns, orgOptions } = toRefs(state);
const { createConfirm, createMessage } = useMessage();
const [registerModal, { openModal: openSyncModal }] = useModal();
const [registerCountModal, { openModal: openCountModal }] = useModal();

function initData() {
  state.testQyLoading = false;
  state.testSyncLoading = false;
  getOrgOptions();
  getSocialsConfigs();
  getSynDataFun(1);
}
function getSocialsConfigs() {
  getSocialsConfig().then((res) => {
    state.baseForm = res.data;
    state.eventsList[0].select = !!state.baseForm.qyhIsSynOrg;
    state.eventsList[1].select = !!state.baseForm.qyhIsSynUser;
  });
}
function getOrgOptions() {
  getOrganizeSyncList({ parentId: '0' }).then((res) => {
    state.orgOptions = res.data.list || [];
  });
}
function handleRelieve() {
  if (state.btnLoading) return;
  createConfirm({
    iconType: 'warning',
    title: '解除确认',
    content: '确定解除当前选中组织的同步关系?',
    onOk: () => {
      clearAllSyn(1).then((res) => {
        createMessage.success(res.msg);
        initData();
      });
    },
  });
}
function handleSubmit() {
  state.baseForm.qyhIsSynOrg = state.eventsList[0].select ? 1 : 0;
  state.baseForm.qyhIsSynUser = state.eventsList[1].select ? 1 : 0;
  createConfirm({
    iconType: 'warning',
    title: $t('common.tipTitle'),
    content: '您确定要保存，是否继续?',
    onOk: () => {
      state.btnLoading = true;
      updateSocialsConfig(state.baseForm)
        .then((res) => {
          createMessage.success(res.msg);
          state.btnLoading = false;
          initData();
        })
        .catch(() => {
          state.btnLoading = false;
        });
    },
  });
}
function checkQy(type) {
  type === 1 ? (state.testSyncLoading = true) : (state.testQyLoading = true);
  const data = {
    qyhAgentId: state.baseForm.qyhAgentId,
    qyhAgentSecret: state.baseForm.qyhAgentSecret,
    qyhCorpId: state.baseForm.qyhCorpId,
    qyhCorpSecret: state.baseForm.qyhCorpSecret,
  };
  testQy(data, type)
    .then((res) => {
      createMessage.success(res.msg);
      type === 1 ? (state.testSyncLoading = false) : (state.testQyLoading = false);
    })
    .catch(() => {
      type === 1 ? (state.testSyncLoading = false) : (state.testQyLoading = false);
    });
}
function handleSync(record) {
  if (!state.baseForm.qyhDepartment) return createMessage.warning('请选择组织');
  if (!state.baseForm.qyhDisabled && record.synType != '组织') return createMessage.warning('请先同步组织数据');
  state.synData = record;
  openSyncModal(true, state.synData);
}
function getSynDataFun(type) {
  getSynData(type).then((res) => {
    state.resultsList = res.data.map((o) => ({ loading: false, ...o }));
  });
}
function updateSyncData(data) {
  state.synData = data;
  getSocialsConfigs();
}
function handleFailCount(record, resultType, count) {
  if (!count) return;
  const synType = record.synType == '组织' ? 1 : 2;
  openCountModal(true, { synType, resultType });
}

onMounted(() => {
  initData();
});
</script>
<template>
  <div class="jnpf-content-wrapper">
    <div class="jnpf-content-wrapper-center !overflow-auto bg-white">
      <a-form :colon="false" label-align="right" :label-col="{ style: { width: '80px' } }" class="h-full !p-[30px]">
        <JnpfGroupTitle class="-mt-[20px] mb-[20px]" content="企业微信同步配置" />
        <a-row :gutter="20">
          <a-col :span="12" :offset="6" :pull="6">
            <a-form-item label="企业号Id">
              <a-input v-model:value="baseForm.qyhCorpId" allow-clear placeholder="请输入CorpId" />
            </a-form-item>
          </a-col>
          <a-col :span="12" :offset="6" :pull="6">
            <a-form-item label="应用凭证">
              <a-input v-model:value="baseForm.qyhAgentId" allow-clear placeholder="请输入AgentId" />
            </a-form-item>
          </a-col>
          <a-col :span="12" :offset="6" :pull="6">
            <a-form-item label="凭证密钥">
              <a-input v-model:value="baseForm.qyhAgentSecret" allow-clear placeholder="请输入AppSecret">
                <template #addonAfter>
                  <LoadingOutlined class="mr-[5px]" v-if="testQyLoading" />
                  <span class="cursor-pointer" @click="checkQy(0)">连接测试</span>
                </template>
              </a-input>
            </a-form-item>
          </a-col>
          <a-col :span="12" :offset="6" :pull="6">
            <a-form-item label="同步密钥">
              <a-input v-model:value="baseForm.qyhCorpSecret" allow-clear placeholder="请输入CorpSecret">
                <template #addonAfter>
                  <LoadingOutlined class="mr-[5px]" v-if="testSyncLoading" />
                  <span class="cursor-pointer" @click="checkQy(1)">同步测试</span>
                </template>
              </a-input>
            </a-form-item>
          </a-col>
          <a-col :span="12" :offset="6" :pull="6">
            <a-form-item label="同步反馈">
              <div :class="{ 'mr-[-90px] flex': baseForm.qyhDisabled }">
                <JnpfSelect v-model:value="baseForm.qyhDepartment" :options="orgOptions" allow-clear show-search :disabled="!!baseForm.qyhDisabled" />
                <a-button type="link" color="error" class="ml-[2px]" v-if="baseForm.qyhDisabled" @click="handleRelieve">解除同步</a-button>
              </div>
            </a-form-item>
          </a-col>
          <a-col :span="24">
            <a-form-item label=" ">
              <div class="mb-[10px] mt-[-12px]">选择一个组织作为最高级组织进行数据同步，同步成功后该组织不可修改。</div>
              <a-table bordered :data-source="resultsList" :columns="resultsColumns" :pagination="false" size="small">
                <template #bodyCell="{ column, record }">
                  <template v-if="column.dataIndex === 'synFailCount'">
                    <p :class="{ 'link-text': record.synFailCount }" @click="handleFailCount(record, 2, record.synFailCount)">
                      {{ record[column.dataIndex] }}
                    </p>
                  </template>
                  <template v-if="column.dataIndex === 'unSynCount'">
                    <p :class="{ 'link-text': record.unSynCount }" @click="handleFailCount(record, 0, record.unSynCount)">
                      {{ record[column.dataIndex] }}
                    </p>
                  </template>
                  <template v-if="column.dataIndex === 'synDate'">
                    <p>{{ record.synDate ? dayjs(record.synDate).format('YYYY-MM-DD HH:mm:ss') : '' }}</p>
                  </template>
                  <template v-if="column.dataIndex === 'action'">
                    <a-button class="action-btn" type="link" @click="handleSync(record)" size="small">同步</a-button>
                  </template>
                </template>
              </a-table>
            </a-form-item>
          </a-col>
        </a-row>
        <a-form-item label="触发事件">
          <a-table bordered :data-source="eventsList" :columns="eventsColumns" :pagination="false" size="small">
            <template #bodyCell="{ column, record }">
              <template v-if="column.dataIndex === 'select'">
                <a-checkbox v-model:checked="record.select" />
              </template>
            </template>
          </a-table>
        </a-form-item>
        <a-form-item label=" ">
          <a-button type="primary" @click.prevent="handleSubmit" :loading="btnLoading">保存</a-button>
        </a-form-item>
      </a-form>
    </div>
    <SyncModal :department-id="baseForm.qyhDepartment" @register="registerModal" @update="updateSyncData" />
    <CountModal @register="registerCountModal" />
  </div>
</template>
