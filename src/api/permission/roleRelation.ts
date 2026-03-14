import { defHttp } from '#/api/request';

enum Api {
  Prefix = '/api/permission/RoleRelation',
}

// 角色关联列表
export function getRoleRelationList(data) {
  return defHttp.get({ url: Api.Prefix, data });
}
// 添加角色关联
export function addRoleRelation(data) {
  return defHttp.post({ url: Api.Prefix, data });
}
// 移除角色关联
export function removeRoleRelation(data) {
  return defHttp.post({ url: `${Api.Prefix}/delete`, data });
}
// 组织/岗位添加角色
export function addRoles(data) {
  return defHttp.post({ url: `${Api.Prefix}/addRoles`, data });
}
// 组织/岗位移除角色
export function removeRoles(data) {
  return defHttp.post({ url: `${Api.Prefix}/deleteRoles`, data });
}
// 角色关联列表
export function getRoleList(data) {
  return defHttp.get({ url: `${Api.Prefix}/roleList`, data });
}
