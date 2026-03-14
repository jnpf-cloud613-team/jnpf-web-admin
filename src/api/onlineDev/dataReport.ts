import { useGlobSetting } from '@jnpf/hooks';

import { defHttp } from '#/api/request';

enum Api {
  Prefix = '/Data',
}

const { dataReportServer } = useGlobSetting();

// 获取大屏下拉框
export function getDataReportList(data) {
  return defHttp.get({ url: dataReportServer + Api.Prefix, data });
}
// 获取报表下拉列表
export function getDataReportSelector() {
  return defHttp.get({ url: `${dataReportServer + Api.Prefix}/Selector` });
}
// 删除报表
export function delDataReport(id) {
  return defHttp.delete({ url: `${dataReportServer + Api.Prefix}/${id}` });
}
// 复制报表
export function copy(id) {
  return defHttp.post({ url: `${dataReportServer + Api.Prefix}/${id}/Actions/Copy` });
}
// 启用禁用报表
export function release(id) {
  return defHttp.put({ url: `${dataReportServer + Api.Prefix}/${id}/Actions/State` });
}
// 获取信息
export function getDataReportInfo(id) {
  return defHttp.get({ url: `${dataReportServer + Api.Prefix}/${id}` });
}
