import { defHttp } from '#/api/request';

enum Api {
  DepartmentPrefix = '/api/permission/Organize/Department',
  Prefix = '/api/permission/Organize',
}

// 获取组织列表异步
export function getOrganizeSyncList(data) {
  return defHttp.get({ url: `${Api.Prefix}/AsyncList/${data.parentId}`, data });
}
// 获取组织列表
export function getOrganizeList(data) {
  return defHttp.get({ url: Api.Prefix, data });
}
// 新建组织
export function create(data) {
  return defHttp.post({ url: Api.Prefix, data });
}
// 修改组织
export function update(data) {
  return defHttp.put({ url: `${Api.Prefix}/${data.id}`, data });
}
// 获取组织
export function getInfo(id) {
  return defHttp.get({ url: `${Api.Prefix}/${id}` });
}
// 删除组织
export function delOrganize(id) {
  return defHttp.delete({ url: `${Api.Prefix}/${id}` });
}
// 导出组织Excel
export function exportExcel(data) {
  return defHttp.get({ url: `${Api.Prefix}/ExportData`, data });
}
// 导入模板下载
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
// 获取组织下拉框列表
export function getOrganizeSelector(data?: any) {
  if (!data) data = { parentId: '0' };
  return defHttp.get({ url: `${Api.Prefix}/Selector`, data });
}
// 获取选中组织基本信息
export function getOrgSelectedList(ids) {
  return defHttp.post({ url: `${Api.Prefix}/SelectedList`, data: { ids } });
}
// 通过组织id获取组织列表
export function getOrgByOrganizeCondition(ids) {
  return defHttp.post({ url: `${Api.Prefix}/OrganizeCondition`, data: { ids } });
}
// 获取组织和岗位下拉框列表
export function getOrgAndPosSelector(data?: any) {
  if (!data) data = { id: '0', type: 'organize' };
  return defHttp.get({ url: `${Api.Prefix}/AsyncPosList`, data });
}
