import { defHttp } from '#/api/request';

enum Api {
  Prefix = '/api/system/Monitor',
}

// 获取系统监控
export function getSysMonitor() {
  return defHttp.get({ url: Api.Prefix });
}
