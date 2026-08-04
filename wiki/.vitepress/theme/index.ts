import DefaultTheme from 'vitepress/theme'
import type { Theme } from 'vitepress'
import GlossaryTooltip from './GlossaryTooltip.vue'
import './glossary.css'

export default {
  extends: DefaultTheme,
  enhanceApp({ app }) {
    app.component('GlossaryTooltip', GlossaryTooltip)
  },
  setup() {
    if (typeof window !== 'undefined') {
      const style = document.createElement('style')
      style.textContent = `.glossary-tooltip { display: none; }`
      document.head.appendChild(style)
    }
  },
} satisfies Theme
