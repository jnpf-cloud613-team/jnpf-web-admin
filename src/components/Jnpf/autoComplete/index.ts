import type { ExtractPropTypes } from 'vue';

import { withInstall } from '@jnpf/utils';

import AutoComplete from './src/AutoComplete.vue';
import { autoCompleteProps } from './src/props';

export const JnpfAutoComplete = withInstall(AutoComplete);
export declare type JnpfAutoCompleteProps = Partial<ExtractPropTypes<typeof autoCompleteProps>>;
