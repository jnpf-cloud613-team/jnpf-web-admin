import type { RouteRecordRaw } from 'vue-router';

import { preferences } from '@vben/preferences';

import { BasicLayout } from '#/layouts';

/** 基本路由，这些路由是必须存在的 */
const basicRoutes: RouteRecordRaw[] = [
  {
    component: BasicLayout,
    meta: {
      order: -1,
      title: '首页',
      i18nCode: 'page.dashboard.title',
      icon: 'lucide:layout-dashboard',
    },
    path: '/',
    name: 'Basic',
    redirect: preferences.app.defaultHomePath,
    children: [
      {
        name: 'Home',
        path: preferences.app.defaultHomePath,
        component: () => import('#/views/_core/home/index.vue'),
        meta: {
          affixTab: false,
          title: '首页',
          i18nCode: 'routes.basic.home',
          icon: 'icon-ym icon-ym-nav-home-fill',
        },
      },
    ],
  },
  {
    path: '/common-route',
    name: 'commonRoute',
    component: BasicLayout,
    meta: {
      title: 'commonRoute',
    },
    children: [
      {
        path: '/messageRecord',
        component: () => import('#/views/_core/messageRecord/index.vue'),
        name: 'messageRecord',
        meta: {
          title: '站内消息',
          i18nCode: 'routes.basic.messageRecord',
          icon: 'icon-ym icon-ym-sysNotice',
        },
      },
      {
        path: '/externalLink',
        component: () => import('#/views/common/externalLink/index.vue'),
        name: 'externalLink',
        meta: {
          title: '链接',
          i18nCode: 'routes.basic.externalLink',
          icon: 'icon-ym icon-ym-generator-link',
        },
      },
      {
        path: '/addFlow/:id',
        component: () => import('#/views/workFlow/addFlow/index.vue'),
        name: 'addFlow',
        meta: {
          title: '发起流程',
          i18nCode: 'routes.workFlow-addFlow',
          icon: 'icon-ym icon-ym-app-rename',
          ignoreAccess: true,
        },
      },
      {
        path: '/workFlowDetail',
        component: () => import('#/views/workFlow/workFlowDetail/index.vue'),
        name: 'workFlowDetail',
        meta: {
          title: '流程详情',
          i18nCode: 'routes.basic.workFlowDetail',
          icon: 'icon-ym icon-ym-workFlow',
          ignoreAccess: true,
        },
      },
      {
        path: '/previewModel',
        component: () => import('#/views/common/dynamicModel/index.vue'),
        name: 'previewModel',
        meta: {
          title: '功能预览',
          i18nCode: 'routes.basic.previewModel',
          icon: 'icon-ym icon-ym-btn-preview',
        },
      },
      {
        path: '/dataManage',
        component: () => import('#/views/common/dynamicModel/index.vue'),
        name: 'dataManage',
        meta: {
          title: '数据管理',
          i18nCode: 'routes.basic.dataManage',
          icon: 'icon-ym icon-ym-webForm',
        },
      },
    ],
  },
  {
    name: 'join',
    path: '/join',
    component: () => import('#/views/_core/join/index.vue'),
    meta: {
      hideMenu: true,
      title: '',
    },
  },
];

export { basicRoutes };
