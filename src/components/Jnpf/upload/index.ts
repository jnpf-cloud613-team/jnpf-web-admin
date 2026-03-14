import { withInstall } from '@jnpf/utils';

import UploadBtn from '../upload/src/UploadBtn.vue';
import UploadFile from './src/UploadFile.vue';
import UploadImg from './src/UploadImg.vue';
import UploadImgSingle from './src/UploadImgSingle.vue';

export const JnpfUploadBtn = withInstall(UploadBtn);
export const JnpfUploadFile = withInstall(UploadFile);
export const JnpfUploadImg = withInstall(UploadImg);
export const JnpfUploadImgSingle = withInstall(UploadImgSingle);

export { default as UploadFileItem } from './src/SimpleUploader/FileItem.vue';
