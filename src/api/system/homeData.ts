import { defHttp } from '#/api/request';

enum Api {
  Prefix = '/api/system/HomeData',
}

// 获取首页数据
export function getHomeData() {
  return defHttp.get({ url: `${Api.Prefix}` });
}
// 获取首页数据
export function getMySystem() {
  return defHttp.get({ url: `${Api.Prefix}/mySystem` });
}
