import { defHttp } from '#/api/request';

enum Api {
  Prefix = '/api/system/Menu',
}

// 获取菜单列表
export function getMenuList(data?) {
  return defHttp.get({ url: `${Api.Prefix}/ModuleBySystem`, data });
}
// 获取上级菜单下拉框
export function getMenuSelector(data, id?) {
  return defHttp.get({ url: `${Api.Prefix}/Selector/${`${id || '0'}`}`, data });
}
// 获取菜单列表（下拉框）
export function getSelectorAll(data) {
  return defHttp.get({ url: `${Api.Prefix}/Selector/All`, data });
}
// 新建菜单
export function create(data) {
  return defHttp.post({ url: Api.Prefix, data });
}
// 修改菜单
export function update(data) {
  return defHttp.put({ url: `${Api.Prefix}/${data.id}`, data });
}
// 获取菜单详情
export function getInfo(id) {
  return defHttp.get({ url: `${Api.Prefix}/${id}` });
}
// 删除菜单
export function delMenu(id) {
  return defHttp.delete({ url: `${Api.Prefix}/${id}` });
}
// 导出系统菜单数据
export function exportMenu(id) {
  return defHttp.get({ url: `${Api.Prefix}/${id}/Actions/Export` });
}
// 查看权限组
export function getMenuPermissionGroup(data) {
  return defHttp.get({ url: `${Api.Prefix}/getPermissionGroup/${data.id}` });
}
// 通过权限组id获取相关权限
export function getMenuPermissionInfo(data) {
  return defHttp.get({ url: `${Api.Prefix}/getPermission/${data.id}/${data.permissionId}` });
}
// 获取上级菜单下拉框(发布过滤)
export function getMenuSelectorFilter(data, id = '0') {
  return defHttp.get({ url: `${Api.Prefix}/SelectorFilter/${id || '0'}`, data });
}
// 获取菜单表单
export function getMenuSelectorForm(data) {
  return defHttp.get({ url: `${Api.Prefix}/Selector/Form`, data });
}
// 获取菜单表单
export function getMenuSelectorFormTree() {
  return defHttp.get({ url: `${Api.Prefix}/getSystemMenu` });
}
// 获取特定类型菜单列表(带分页)
export function getMenuListFormType(data) {
  return defHttp.get({ url: `${Api.Prefix}/Selector/Page`, data });
}
