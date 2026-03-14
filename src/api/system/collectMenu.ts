import { defHttp } from '#/api/request';

enum Api {
  Prefix = '/api/system/MenuData',
}

// 获取收藏菜单列表
export function getCollectMenuList(data) {
  return defHttp.get({ url: Api.Prefix, data });
}
// 收藏菜单
export function createCollectMenu(id) {
  return defHttp.post({ url: `${Api.Prefix}/${id}` });
}
// 取消收藏菜单
export function deLCollectMenu(id) {
  return defHttp.delete({ url: `${Api.Prefix}/${id}` });
}
// 添加常用
export function addCommonMenu(id) {
  return defHttp.post({ url: `${Api.Prefix}/useModuleNum/${id}` });
}
