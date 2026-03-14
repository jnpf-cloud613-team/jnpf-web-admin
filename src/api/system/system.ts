import { defHttp } from '#/api/request';

enum Api {
  Prefix = '/api/system/System',
}

// 获取应用列表
export function getSystemList(data?) {
  return defHttp.get({ url: Api.Prefix, data });
}
// 获取权限应用列表
export function getAuthSystemList(data?) {
  return defHttp.get({ url: `${Api.Prefix}/userAuthList`, data });
}
// 新建应用
export function create(data) {
  return defHttp.post({ url: Api.Prefix, data });
}
// 修改应用
export function update(data) {
  return defHttp.put({ url: `${Api.Prefix}/${data.id}`, data });
}
// 获取应用
export function getInfo(id) {
  return defHttp.get({ url: `${Api.Prefix}/${id}` });
}
// 删除应用
export function delSystem(id) {
  return defHttp.delete({ url: `${Api.Prefix}/${id}` });
}
// 复制应用
export function copySystem(id) {
  return defHttp.post({ url: `${Api.Prefix}/${id}/Actions/Copy` });
}
// 导出应用
export function exportSystem(id) {
  return defHttp.get({ url: `${Api.Prefix}/${id}/Actions/Export` });
}
// 获取应用授权信息
export function getAppAuth(id) {
  return defHttp.get({ url: `${Api.Prefix}/getAppAuthorization/${id}` });
}
// 保存应用授权信息
export function saveAppAuth(data) {
  return defHttp.post({ url: `${Api.Prefix}/saveAppAuthorization`, data });
}
// 移交应用创建人
export function changeAppAuth(data) {
  return defHttp.post({ url: `${Api.Prefix}/changeAppAuthorization`, data });
}
// 获取开发人员列表
export function getDevUser(data) {
  return defHttp.get({ url: `${Api.Prefix}/getDevUser`, data });
}
// 流程监控所属应用
export function getSystemSelector(data?) {
  return defHttp.get({ url: `${Api.Prefix}/Selector`, data });
}
// 获取所有应用
export function getSystemlist(data?) {
  return defHttp.get({ url: `${Api.Prefix}/Selector`, data });
}
// 置顶应用
export function setPin(data) {
  return defHttp.post({ url: `${Api.Prefix}/actionTop`, data });
}
