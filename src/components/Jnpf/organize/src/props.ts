export const baseProps = {
  ableIds: { default: () => [], type: Array as PropType<string[]> },
  allowClear: { default: true, type: Boolean },
  buttonShowType: { default: '', type: String },
  buttonType: { default: 'select', type: String as PropType<'' | 'button' | 'select' | undefined> },
  disabled: { default: false, type: Boolean },
  hasSys: { default: false, type: Boolean },
  multiple: { default: false, type: Boolean },
  placeholder: { default: '请选择', type: String },
  required: { default: false, type: Boolean },
  selectType: { default: 'all', type: String },
  showSelectedList: { default: true, type: Boolean },
  size: String,
  value: { type: [String, Array] as PropType<string | string[]> },
};

export const organizeSelectProps = {
  ...baseProps,
  modalTitle: { default: '选择组织', type: String },
};
export const posSelectProps = {
  ...baseProps,
  modalTitle: { default: '选择岗位', type: String },
};
export const roleSelectProps = {
  ...baseProps,
  modalTitle: { default: '选择角色', type: String },
  roleType: { default: 'user', type: String as PropType<'organize' | 'position' | 'user'> },
};
export const groupSelectProps = {
  ...baseProps,
  modalTitle: { default: '选择分组', type: String },
};
export const userSelectProps = {
  ...baseProps,
  ableRelationIds: { default: () => [], type: Array as PropType<string[]> },
  modalTitle: { default: '选择用户', type: String },
};
export const usersSelectProps = {
  ...baseProps,
  modalTitle: { default: '选择用户', type: String },
  multiple: { default: true, type: Boolean },
};
