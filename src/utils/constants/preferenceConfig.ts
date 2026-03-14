import type { Preferences } from '@vben-core/preferences';
import type { DeepPartial } from '@vben-core/typings';

const defaultPreferencesConfig: DeepPartial<Preferences> = {
  app: {
    layout: 'sidebar-nav',
    colorGrayMode: false,
    colorWeakMode: false,
  },
  theme: {
    bgType: '',
    builtinType: 'default',
    colorPrimary: 'hsl(209 100% 55%)',
    mode: 'light',
    semiDarkHeader: false,
    semiDarkSidebar: false,
  },
  transition: {
    enable: true,
    loading: true,
    name: 'fade-slide',
    progress: true,
  },
  tabbar: {
    draggable: true,
    enable: true,
    keepAlive: false,
    maxCount: 0,
    middleClickToClose: false,
    showIcon: true,
    styleType: 'chrome',
    wheelable: true,
  },
  widget: {
    fullscreen: true,
    globalSearch: true,
    languageToggle: true,
    lockScreen: true,
    notification: true,
    refresh: true,
    sidebarToggle: true,
  },
};

export { defaultPreferencesConfig };
