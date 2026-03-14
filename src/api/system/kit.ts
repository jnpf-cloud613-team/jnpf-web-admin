import { defHttp } from '#/api/request';

enum Api {
  Prefix = '/api/system/Kit',
}

// 获取套件列表(带分页)
export function getKitList(data) {
  return defHttp.get({ url: Api.Prefix, data });
}
// 获取套件下拉框列表
export function getKitSelector() {
  return defHttp.get({ url: `${Api.Prefix}/Selector` });
}
// 新建套件
export function create(data) {
  return defHttp.post({ url: Api.Prefix, data });
}
// 修改套件
export function update(data) {
  return defHttp.put({ url: `${Api.Prefix}/${data.id}`, data });
}
// 获取套件
export function getInfo(id) {
  return defHttp.get({ url: `${Api.Prefix}/${id}` });
}
// 删除套件
export function delKit(id) {
  return defHttp.delete({ url: `${Api.Prefix}/${id}` });
}
// 复制套件
export function copy(id) {
  return defHttp.post({ url: `${Api.Prefix}/${id}/Actions/Copy` });
}
// 导出
export function exportTpl(id) {
  return defHttp.get({ url: `${Api.Prefix}/${id}/Actions/Export` });
}
