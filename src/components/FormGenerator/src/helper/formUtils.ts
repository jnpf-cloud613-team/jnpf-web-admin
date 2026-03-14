import { buildBitUUID } from '@jnpf/utils';

import { cloneDeep } from 'lodash-es';

import {
  formConf as defaultFormConf,
  inputComponents,
  ocrComponents,
  selectComponents,
  systemComponents,
} from '#/components/FormGenerator/src/helper/componentMap';
import { dyOptionsList } from '#/components/FormGenerator/src/helper/config';

export function buildFields(aiModelList) {
  // 可支持组件
  const componentList = cloneDeep([...inputComponents, ...selectComponents, ...systemComponents, ...ocrComponents]);
  // 处理组件字段
  const handleField = (child, tableName?, isSubTable = false) => {
    const component = componentList.find((o) => o.__config__.jnpfKey === child.fieldComponent) || componentList[0];
    const field: any = {
      ...component,
      __config__: {
        ...component.__config__,
        label: child.fieldTitle,
        formId: child.formId ? child.formId : `formItemAi${buildBitUUID()}`,
        renderKey: Date.now(),
        isSubTable,
      },
      __vModel__: child.fieldName,
    };
    if (isSubTable) field.__config__.parentVModel = tableName;
    if (dyOptionsList.includes(component.__config__.jnpfKey)) field.options = child.fieldOptions || [];
    return field;
  };
  // 处理组件
  const handleItemModel: any = (item) => {
    if (item.isMain) {
      return item.fields.map((child) => handleField(child));
    } else {
      const tableComponent: any = componentList.find((o) => o.__config__.jnpfKey === 'table');
      const children = item.fields.map((child) => handleField(child, item.tableName, true));
      return {
        ...tableComponent,
        __config__: {
          ...tableComponent.__config__,
          label: item.tableTitle,
          children,
        },
        __vModel__: `tableField${buildBitUUID()}`,
      };
    }
  };
  return aiModelList.flatMap((element) => handleItemModel(element)) || [];
}
export function buildFormData(aiModelList) {
  // 表单默认数据
  const defaultDataForm = {
    id: '',
    fullName: '',
    enCode: '',
    type: 1,
    webType: 2,
    dbLinkId: '0',
    sortCode: 0,
    state: 1,
    category: '',
    description: '',
    interfaceId: '',
    interfaceName: '',
    interfaceParam: '',
    columnData: null,
    appColumnData: null,
    tables: '[]',
  };
  const formData = cloneDeep(defaultFormConf);
  formData.fields = buildFields(aiModelList) || [];
  return { ...defaultDataForm, formData: JSON.stringify(formData) };
}
