<script lang="ts" setup>
import { computed, inject, onBeforeMount, ref, unref, watch } from 'vue';

import { useAttrs } from '@jnpf/hooks';

import { Form } from 'ant-design-vue';

import { $t } from '#/locales';
import { useGeneratorStore } from '#/store';

defineOptions({ inheritAttrs: false, name: 'JnpfRelationFormAttr' });
const props = defineProps(['value', 'showField', 'relationField', 'detailed', 'isStorage', 'disabled']);
const emit = defineEmits(['update:value']);
const formItemContext = Form.useInjectFormItemContext();
const generatorStore = useGeneratorStore();
const emitter: any = inject('emitter');
const innerValue = ref<number | string | undefined>(undefined);
const attrs: any = useAttrs({ excludeDefaultKeys: false });

const getBindValue = computed(() => ({
  disabled: props.disabled,
  placeholder: props.isStorage ? $t('component.jnpf.relationFormAttr.storage') : $t('component.jnpf.relationFormAttr.unStorage'),
  readonly: true,
}));
const getStyle = computed(() => (Reflect.has(unref(attrs), 'style') ? unref(attrs).style : {}));

watch(
  () => generatorStore.getRelationData,
  (val) => {
    setValue(val);
  },
  {
    deep: true,
    immediate: true,
  },
);

function setValue(value) {
  if (props.isStorage || !props.showField || !props.relationField) return;
  const obj = value[props.relationField] || {};
  innerValue.value = obj[props.showField] || obj[props.showField] == 0 ? obj[props.showField] : '';
}

onBeforeMount(() => {
  emitter.on('setRelationData', (data) => {
    if (!props.isStorage || !props.showField || !props.relationField || props.relationField != data.jnpfRelationField) return;
    innerValue.value = data[props.showField] || data[props.showField] == 0 ? data[props.showField] : '';
    emit('update:value', innerValue.value);
    formItemContext.onFieldChange();
  });
});
</script>

<template>
  <div :style="getStyle">
    <a-input v-model:value="innerValue" v-bind="getBindValue" v-if="!detailed" />
    <p v-else>{{ innerValue }}</p>
  </div>
</template>
