import { defHttp } from '#/api/request';

enum Api {
  Prefix = '/api/permission/Position',
}

// 获取岗位树形
export function getPositionList(data) {
  return defHttp.get({ url: Api.Prefix, data });
}
// 新建岗位
export function create(data) {
  return defHttp.post({ url: Api.Prefix, data });
}
// 修改岗位
export function update(data) {
  return defHttp.put({ url: `${Api.Prefix}/${data.id}`, data });
}
// 获取岗位
export function getInfo(id) {
  return defHttp.get({ url: `${Api.Prefix}/${id}` });
}
// 删除岗位
export function delPosition(id) {
  return defHttp.delete({ url: `${Api.Prefix}/${id}` });
}
// 设为责任岗位
export function setDutyPosition(id, organizeId) {
  return defHttp.post({ url: `${Api.Prefix}/${id}/Actions/DutyPosition?organizeId=${organizeId}` });
}
// 设为岗位责任人
export function setDutyUser(id, userId) {
  return defHttp.post({ url: `${Api.Prefix}/${id}/Actions/DutyUser?userId=${userId}` });
}
// 通过岗位id获取岗位树形
export function getPositionByCondition(ids) {
  return defHttp.post({ url: `${Api.Prefix}/PositionCondition`, data: { ids } });
}
// 通过组织id获取岗位下拉框列表(过滤掉默认岗位)
export function getPositionSelectorTree(data) {
  return defHttp.get({ url: `${Api.Prefix}/SelectorTree`, data });
}
// 获取岗位下拉框列表
export function getPositionSelector(data) {
  return defHttp.get({ url: `${Api.Prefix}/Selector`, data });
}
// 获取选中岗位信息
export function getPositionSelectedList(ids) {
  return defHttp.post({ url: `${Api.Prefix}/SelectedList`, data: { ids } });
}
// 导出岗位Excel
export function exportExcel(data) {
  return defHttp.get({ url: `${Api.Prefix}/ExportData`, data });
}
// 岗位导入模板下载
export function templateDownload() {
  return defHttp.get({ url: `${Api.Prefix}/TemplateDownload` });
}
// 岗位导入
export function importData(data) {
  return defHttp.post({ url: `${Api.Prefix}/ImportData`, data });
}
// 岗位导入预览
export function importPreview(data) {
  return defHttp.get({ url: `${Api.Prefix}/ImportPreview`, data });
}
// 岗位导出错误数据
export function exportExceptionData(data) {
  return defHttp.post({ url: `${Api.Prefix}/ExportExceptionData`, data });
}
