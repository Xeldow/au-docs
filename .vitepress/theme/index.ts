import { h } from 'vue'
import type { Theme } from 'vitepress'
import DefaultTheme from 'vitepress/theme'
import './au-design-managed/au-tokens.css'
import './au-theme-extensions.css'
import AuStyleSwitch from './AuStyleSwitch.vue'

export default {
  extends: DefaultTheme,
  Layout() {
    return h(DefaultTheme.Layout, null, {
      'nav-bar-content-after': () => h(AuStyleSwitch),
    })
  },
} satisfies Theme
