import { defHttp } from '#/api/request';

enum Api {
  Prefix = '/api/system/Log',
}

// 获取系统日志信息
export function getLogList(data) {
  return defHttp.get({ url: Api.Prefix, data });
}
// 删除或批量删除日志
export function delLog(data) {
  return defHttp.delete({ url: Api.Prefix, data });
}
// 一键清空
export function batchDelLog(type, interfaceId?) {
  return defHttp.delete({ url: `${Api.Prefix}/${type}${interfaceId ? `?dataInterFaceId=${interfaceId}` : ''}` });
}
// 获取详情
export function getInfo(id) {
  return defHttp.get({ url: `${Api.Prefix}/${id}` });
}
// 个人中心日志一键清空
export function batchDelLoginLog() {
  return defHttp.delete({ url: `${Api.Prefix}/deleteLoginLog` });
}
