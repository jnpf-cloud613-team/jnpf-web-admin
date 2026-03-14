<script lang="ts" setup>
import { reactive, toRefs } from 'vue';

import { useMessage } from '@jnpf/hooks';
import { BasicPopup, usePopupInner } from '@jnpf/ui/popup';

import { deleteSocials, getSocialsUserListByUser } from '#/api/permission/socialsUser';

interface State {
  list: any[];
  userId: string;
}

const { createMessage, createConfirm } = useMessage();
const [registerPopup, { changeLoading }] = usePopupInner(init);
const state = reactive<State>({
  list: [],
  userId: '',
});
const { list } = toRefs(state);

function init(data) {
  changeLoading(true);
  state.userId = data.id;
  initData();
}
function initData() {
  state.list = [];
  changeLoading(true);
  getSocialsUserListByUser(state.userId).then((res) => {
    state.list = res.data;
    changeLoading(false);
  });
}
function handleDel(id) {
  createConfirm({
    iconType: 'warning',
    title: '提示',
    content: '确定要解除该账号绑定?',
    onOk: () => {
      deleteSocials(state.userId, id)
        .then((res) => {
          createMessage.success(res.msg).then(() => {
            initData();
          });
        })
        .catch(() => {
          initData();
        });
    },
  });
}
</script>

<template>
  <BasicPopup v-bind="$attrs" @register="registerPopup" title="社交账号">
    <div class="socials-list-justAuth">
      <div class="socials-item" v-for="(item, i) in list" :key="i">
        <div class="socials-item-main">
          <img :src="item.logo" class="item-img" />
          <div class="item-txt">
            <p class="item-name">{{ item.name }}</p>
            <p class="item-desc">{{ item.describetion }}</p>
          </div>
          <div class="item-btn">
            <a-button v-if="item.entity" @click="handleDel(item.entity.id)">解绑</a-button>
          </div>
        </div>
      </div>
    </div>
  </BasicPopup>
</template>
