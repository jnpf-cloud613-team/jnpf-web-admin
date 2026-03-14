import { defHttp } from '#/api/request';

enum Api {
  Prefix = '/api/permission/Action',
}

// 获取动作列表
export function getActionList(data) {
  return defHttp.get({ url: Api.Prefix, data });
}
// 新建动作
export function create(data) {
  return defHttp.post({ url: Api.Prefix, data });
}
// 修改动作
export function update(data) {
  return defHttp.put({ url: `${Api.Prefix}/${data.id}`, data });
}
// 获取动作
export function getInfo(id) {
  return defHttp.get({ url: `${Api.Prefix}/${id}` });
}
// 删除动作
export function delAction(id) {
  return defHttp.delete({ url: `${Api.Prefix}/${id}` });
}
