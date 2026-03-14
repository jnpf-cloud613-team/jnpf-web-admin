// 动态options
const dyOptionsList = ['radio', 'checkbox', 'select', 'cascader', 'treeSelect'];
// 展示组件
const vModelIgnoreList = ['divider', 'text', 'link', 'alert', 'groupTitle', 'button', 'barcode', 'qrcode', 'iframe', 'relationQuery'];
// 动态存储
const dyStorageList = ['relationFormAttr', 'popupAttr', 'calculate', 'dateCalculate'];
// 不添加vModel
const noVModelList = [...vModelIgnoreList, ...dyStorageList];
// ocr
const ocrList = [
  'textOcr',
  'idCardFrontOcr',
  'idCardBackOcr',
  'businessLicenseOcr',
  'invoiceOcr',
  'drivingLicenseOcr',
  'vehicleLicenseOcr',
  'bankCardOcr',
  'trainTicketOcr',
];
// 不可以添加到子表组件
const noTableAllowList = [...vModelIgnoreList, ...ocrList, 'editor', 'radio', 'checkbox', 'colorPicker', 'table'];
// 不可以添加到列表展示
const noColumnShowList = [...vModelIgnoreList, 'colorPicker', 'editor', 'relationFormAttr', 'popupAttr'];
// 不可以添加到搜索
const noSearchList = [
  ...noColumnShowList,
  ...ocrList,
  'switch',
  'timeRange',
  'dateRange',
  'relationForm',
  'popupSelect',
  'popupTableSelect',
  'uploadImg',
  'uploadFile',
  'sign',
  'signature',
];
// 搜索时控件为input
const useInputList = ['input', 'textarea', 'billRule', 'location'];
// 搜索时控件为日期选择器
const useDateList = ['createTime', 'modifyTime'];
// 搜索时控件为下拉选择器
const useSelectList = ['radio', 'checkbox', 'select'];
// 系统控件
const systemComponentsList = ['createUser', 'createTime', 'modifyUser', 'modifyTime', 'currOrganize', 'currPosition', 'billRule'];
// 不允许关联到联动里面的控件
const noAllowRelationList = ['table', 'uploadImg', 'uploadFile', 'modifyUser', 'modifyTime'];
// 不允许关联表单选择的控件
const noAllowSelectList = [...noAllowRelationList, ...systemComponentsList, 'relationForm', 'popupSelect'];
// 不允许分组和排序
const noGroupList = [...ocrList, 'sign', 'signature', 'location', 'uploadImg', 'uploadFile', 'editor'];
// 列表需要slots插槽
const slotsList = [...ocrList, 'calculate', 'input', 'inputNumber', 'rate', 'relationForm', 'sign', 'signature', 'slider', 'uploadFile', 'uploadImg'];
// 列表超出省略无效控件
const overflowInvalidList = [...ocrList, 'rate', 'uploadFile'];
// 条件不支持控件
const noAllowConditionList = [
  'alert',
  'button',
  'colorPicker',
  'editor',
  'link',
  'popupAttr',
  'relationFormAttr',
  'sign',
  'signature',
  'table',
  'text',
  'uploadFile',
  'uploadImg',
  ...ocrList,
];

export {
  dyOptionsList,
  noAllowConditionList,
  noAllowRelationList,
  noAllowSelectList,
  noColumnShowList,
  noGroupList,
  noSearchList,
  noTableAllowList,
  noVModelList,
  ocrList,
  overflowInvalidList,
  slotsList,
  systemComponentsList,
  useDateList,
  useInputList,
  useSelectList,
  vModelIgnoreList,
};
