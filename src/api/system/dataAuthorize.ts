import { defHttp } from '#/api/request';

enum Api {
  Prefix = '/api/system/ModuleDataAuthorizeScheme',
}

// 获取方案管理列表
export function getDataAuthorizeList(data) {
  return defHttp.get({ url: `${Api.Prefix}/${data.menuId}/List`, data });
}
// 新建方案
export function create(data) {
  return defHttp.post({ url: Api.Prefix, data });
}
// 更新方案
export function update(data) {
  return defHttp.put({ url: `${Api.Prefix}/${data.id}`, data });
}
// 获取方案
export function getInfo(id) {
  return defHttp.get({ url: `${Api.Prefix}/${id}` });
}
// 删除方案
export function del(id) {
  return defHttp.delete({ url: `${Api.Prefix}/${id}` });
}
