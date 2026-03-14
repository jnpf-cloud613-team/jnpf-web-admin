import { defHttp } from '#/api/request';

enum Api {
  Prefix = '/api/system/Ai',
}

// 获取AI模型配置列表
export function getAIModelList(data) {
  return defHttp.get({ url: Api.Prefix, data });
}
// 新建AI模型配置
export function create(data) {
  return defHttp.post({ url: Api.Prefix, data });
}
// 修改AI模型配置
export function update(data: { id: string }) {
  return defHttp.put({ url: `${Api.Prefix}/${data.id}`, data });
}
// 获取AI模型配置
export function getInfo(id: string) {
  return defHttp.get({ url: `${Api.Prefix}/${id}` });
}
// 删除AI模型配置
export function delAIModel(id: string) {
  return defHttp.delete({ url: `${Api.Prefix}/${id}` });
}
// 删除AI模型配置
export function checkAi(data) {
  return defHttp.post({ url: `${Api.Prefix}/checkAi`, data });
}
