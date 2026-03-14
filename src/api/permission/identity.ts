import { defHttp } from '#/api/request';

enum Api {
  Prefix = '/api/permission/Standing',
}

// 获取身份列表
export function getIdentityList(data?) {
  return defHttp.get({ url: Api.Prefix, data });
}
// 新建身份
export function create(data) {
  return defHttp.post({ url: Api.Prefix, data });
}
// 修改身份
export function update(data) {
  return defHttp.put({ url: `${Api.Prefix}/${data.id}`, data });
}
// 获取身份
export function getInfo(id) {
  return defHttp.get({ url: `${Api.Prefix}/${id}` });
}
// 删除身份
export function delIdentity(id) {
  return defHttp.delete({ url: `${Api.Prefix}/${id}` });
}
// 获取身份关联列表
export function getIdentityRelation(data?) {
  return defHttp.get({ url: `${Api.Prefix}/list`, data });
}
// 添加身份关联
export function addIdentityRelation(id, data?) {
  return defHttp.post({ url: `${Api.Prefix}/${id}/Actions/AddObject`, data });
}
// 移除身份关联
export function removeIdentityRelation(id, data?) {
  return defHttp.post({ url: `${Api.Prefix}/${id}/Actions/DeleteObject`, data });
}
