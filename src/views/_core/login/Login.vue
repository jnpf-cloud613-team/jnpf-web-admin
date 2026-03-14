<script lang="ts" setup>
import { computed, ref } from 'vue';

import banner from '#/assets/images/login-banner.png';
import companyLogo from '#/assets/images/login-company-logo.png';
import { useBaseStore } from '#/store';

import LoginForm from './LoginForm.vue';
import LoginFormTitle from './LoginFormTitle.vue';

const baseStore = useBaseStore();
const loading = ref<boolean>(false);

const getSysConfig = computed(() => baseStore.getSysConfig);

function changeLoading(boo = false) {
  loading.value = !!boo;
}
</script>
<template>
  <div class="jnpf-login-container" v-loading="loading">
    <div class="login-version" v-if="getSysConfig && getSysConfig.sysVersion">
      <p class="login-version-text">{{ getSysConfig.sysVersion }}</p>
    </div>
    <div class="login-header">
      <a class="login-company-logo" target="_blank" href="https://www.jnpfsoft.com">
        <img class="login-company-logo-img -enter-x" :src="companyLogo" />
      </a>
    </div>
    <div class="login-content">
      <div class="login-left hidden xl:block">
        <LoginFormTitle class="-enter-x" />
        <img class="login-banner -enter-x" :src="banner" />
      </div>
      <div class="jnpf-login-container-form enter-x h-[620px] xl:h-full">
        <LoginFormTitle class="-enter-x xl:hidden" />
        <LoginForm @change-loading="changeLoading" />
      </div>
    </div>
    <div class="copyright">{{ getSysConfig.copyright }}</div>
  </div>
</template>
<style lang="scss">
@use './index.scss' as *;
</style>
