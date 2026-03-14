export const relationQueryProps = {
  title: { default: '', type: String },
  showTitle: { default: true, type: Boolean },
  modelId: { default: '', type: String },
  columnOptions: { default: () => [], type: Array },
  sortRule: { default: () => [], type: Array },
  queryRule: { default: () => {}, type: Object },
  formData: { default: () => {}, type: Object },
  defaultEmpty: { default: false, type: Boolean },
  hasPage: { default: false, type: Boolean },
  pageSize: { default: 20, type: Number },
};
