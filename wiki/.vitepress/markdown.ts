import type { MarkdownOptions } from 'vitepress'
import { glossaryEntries } from './glossary'

const termList = Object.keys(glossaryEntries).sort((a, b) => b.length - a.length)

function glossaryPlugin(md: any) {
  const defaultFence = md.renderer.rules.fence
  const defaultCodeInline = md.renderer.rules.code_inline

  md.renderer.rules.code_inline = (tokens: any[], idx: number, options: any, env: any, self: any) => {
    const content = tokens[idx].content.trim()
    const entry = glossaryEntries[content]
    if (entry) {
      const phonetic = entry.phonetic ? `<span class="glossary-phonetic">${entry.phonetic}</span>` : ''
      return `<span class="glossary-term" data-glossary="${md.utils.escapeHtml(content)}"><span class="glossary-word">${md.utils.escapeHtml(content)}</span><span class="glossary-tooltip">${phonetic}<span class="glossary-desc">${md.utils.escapeHtml(entry.desc)}</span></span></span>`
    }
    return defaultCodeInline(tokens, idx, options, env, self)
  }
}

export const markdown: MarkdownOptions = {
  config: (md) => {
    md.use(glossaryPlugin)
  },
}
