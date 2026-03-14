<script lang="ts">
import { defineComponent } from 'vue';

import { propTypes } from '@jnpf/utils';

import { Menu } from 'ant-design-vue';

export default defineComponent({
  components: { MenuItem: Menu.Item },
  name: 'DropdownMenuItem',
  props: {
    itemKey: propTypes.string,
    text: propTypes.string,
    icon: propTypes.string,
  },
});
</script>
<template>
  <MenuItem :key="itemKey">
    <span class="flex items-center">
      <i :class="icon" class="mr-[8px]"></i>
      <span>{{ text }}</span>
    </span>
  </MenuItem>
</template>
