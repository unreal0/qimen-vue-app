import { defineClientConfig } from 'vitepress/client'

export default defineClientConfig({
  enhance({ app }) {
    if (typeof window !== 'undefined') {
      document.addEventListener('DOMContentLoaded', () => {
        document.addEventListener('mouseenter', (e: Event) => {
          const target = e.target as HTMLElement
          if (target.closest('.glossary-term')) {
            const term = target.closest('.glossary-term') as HTMLElement
            const tooltip = term.querySelector('.glossary-tooltip') as HTMLElement
            if (tooltip) {
              tooltip.style.display = 'block'
            }
          }
        }, true)
        document.addEventListener('mouseleave', (e: Event) => {
          const target = e.target as HTMLElement
          if (target.closest('.glossary-term')) {
            const term = target.closest('.glossary-term') as HTMLElement
            const tooltip = term.querySelector('.glossary-tooltip') as HTMLElement
            if (tooltip) {
              tooltip.style.display = ''
            }
          }
        }, true)
      })
    }
  },
})
