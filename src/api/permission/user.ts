import { defHttp } from '#/api/request';

enum Api {
  Prefix = '/api/permission/Users',
}

// 获取用户列表
export function getUserList(params) {
  return defHttp.get({ url: Api.Prefix, params });
}
// 获取用户下拉框列表
export function getUserSelector(data) {
  return defHttp.get({ url: `${Api.Prefix}/Selector`, data });
}
// 新建用户
export function createUser(data) {
  return defHttp.post({ url: Api.Prefix, data });
}
// 修改用户
export function updateUser(data) {
  return defHttp.put({ url: `${Api.Prefix}/${data.id}`, data });
}
// 获取用户信息
export function getUserInfo(id) {
  return defHttp.get({ url: `${Api.Prefix}/${id}` });
}
// 删除用户
export function delUser(id) {
  return defHttp.delete({ url: `${Api.Prefix}/${id}` });
}
// 批量删除用户
export function batchDelete(data) {
  return defHttp.post({ url: `${Api.Prefix}/BatchDelete`, data });
}
// 修改用户密码
export function resetUserPassword(data) {
  return defHttp.post({ url: `${Api.Prefix}/${data.id}/Actions/ResetPassword`, data });
}
// 批量更新用户状态
export function batchUpdateState(data) {
  return defHttp.post({ url: `${Api.Prefix}/BatchUpdateState`, data });
}
// 解除锁定
export function unlockUser(id) {
  return defHttp.put({ url: `${Api.Prefix}/${id}/Actions/unlock` });
}
// 获取用户基本信息
export function getUserInfoList(ids) {
  return defHttp.post({ url: `${Api.Prefix}/getUserList`, data: { ids } });
}
// 导出用户Excel
export function exportExcel(data) {
  return defHttp.get({ url: `${Api.Prefix}/ExportData`, data });
}
// 用户导入模板下载
export function templateDownload() {
  return defHttp.get({ url: `${Api.Prefix}/TemplateDownload` });
}
// 导入
export function importData(data) {
  return defHttp.post({ url: `${Api.Prefix}/ImportData`, data });
}
// 导入预览
export function importPreview(data) {
  return defHttp.get({ url: `${Api.Prefix}/ImportPreview`, data });
}
// 导出错误数据
export function exportExceptionData(data) {
  return defHttp.post({ url: `${Api.Prefix}/ExportExceptionData`, data });
}
// 获取选中组织、岗位、角色、用户基本信息
export function getSelectedList(ids) {
  return defHttp.post({ url: `${Api.Prefix}/getSelectedList`, data: { ids } });
}
// 获取选中组织、岗位、角色、用户基本信息
export function getSelectedUserList(data) {
  return defHttp.post({ url: `${Api.Prefix}/getSelectedUserList`, data });
}
// 获取离职交接数据
export function getWorkByUser(data) {
  return defHttp.get({ url: `${Api.Prefix}/getWorkByUser`, data });
}
// 工作交接
export function workHandover(data) {
  return defHttp.post({ url: `${Api.Prefix}/workHandover`, data });
}
// 获取用户列表（同一部门、同一岗位、同一公司）
export function getReceiveUserList(data) {
  return defHttp.get({ url: `${Api.Prefix}/ReceiveUserList`, data });
}
// 通过用户id获取相同岗位用户
export function getSamePosUser(data) {
  return defHttp.get({ url: `${Api.Prefix}/${data.id}/SelectorByUserPosId`, data });
}
// 用户岗位
export function getUserPosition(id) {
  return defHttp.get({ url: `${Api.Prefix}/${id}/GetPosition` });
}
// 设置用户岗位
export function setUserPosition(data) {
  return defHttp.post({ url: `${Api.Prefix}/${data.id}/SetPosition`, data });
}
// 批量设置用户岗位
export function batchSetUserPosition(data) {
  return defHttp.post({ url: `${Api.Prefix}/SetPositionBatch`, data });
}
// 获取权限分组
export function getAuthGroup(data?) {
  return defHttp.get({ url: `${Api.Prefix}/getAllPermission`, data });
}
// 用户查看权限
export function getAuthList(data) {
  return defHttp.get({ url: `${Api.Prefix}/Authorize`, data });
}
