// 轻量 Markdown 渲染器
// 支持：标题 / 段落 / 表格 / 有序无序列表 / 代码块 / 引用 / 分割线
// 行内：加粗 / 斜体 / 行内代码 / 链接 / 删除线
// 仅用于渲染项目内置文档（docs/），不处理复杂 Markdown 语法。

const ESCAPE_MAP: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
}

// 本地图片资源映射：docs/images/ 下的图片经 Vite 打包为资源 URL
const imageModules = import.meta.glob('../../docs/images/*', {
  query: '?url',
  import: 'default',
  eager: true,
}) as Record<string, string>

function resolveImageUrl(src: string): string {
  if (/^(https?:|data:|blob:|\/)/.test(src)) return src
  const normalized = src.replace(/^\.\//, '').replace(/^images\//, 'docs/images/')
  return imageModules[`../../${normalized}`] || imageModules[`../../docs/images/${src.replace(/^images\//, '')}`] || src
}

function escapeHtml(text: string): string {
  return text.replace(/[&<>]/g, ch => ESCAPE_MAP[ch] || ch)
}

function renderInline(text: string): string {
  let html = escapeHtml(text)
  // 恢复 <br>（含段落合并时插入的换行及文档源码中的 <br/>）
  html = html.replace(/&lt;br\s*\/?&gt;/gi, '<br>')
  // 图片 ![](src)（URL 中 & 已转义为 &amp;，浏览器可正确解码）
  html = html.replace(/!\[([^\]]*)\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g, (_m, alt, src) => {
    return `<img src="${resolveImageUrl(src)}" alt="${alt || ''}" loading="lazy">`
  })
  // 行内代码
  html = html.replace(/`([^`\n]+)`/g, '<code>$1</code>')
  // 加粗
  html = html.replace(/\*\*([^*\n]+)\*\*/g, '<strong>$1</strong>')
  // 斜体
  html = html.replace(/\*([^*\n]+)\*/g, '<em>$1</em>')
  // 删除线
  html = html.replace(/~~([^~\n]+)~~/g, '<del>$1</del>')
  // 链接
  html = html.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>')
  return html
}

function isFenceStart(line: string): boolean {
  return /^\s*(```|~~~)/.test(line)
}

function isTableSeparator(line: string): boolean {
  if (!line.includes('|')) return false
  const cells = line.split('|').map(c => c.trim()).filter(c => c.length > 0)
  if (cells.length === 0) return false
  return cells.every(c => /^:?-{3,}:?$/.test(c))
}

function parseTableRow(line: string): string[] {
  return line
    .split('|')
    .map(c => c.trim())
    .filter((c, i, arr) => !(i === 0 && c === '') && !(i === arr.length - 1 && c === ''))
}

export function renderMarkdown(md: string): string {
  const lines = md.replace(/\r\n/g, '\n').split('\n')
  const getLine = (idx: number): string => lines[idx] ?? ''
  const html: string[] = []
  let i = 0

  while (i < lines.length) {
    const line = getLine(i)

    // 空行
    if (!line.trim()) {
      i++
      continue
    }

    // 代码块
    if (isFenceStart(line)) {
      const fenceChar = (line.match(/^\s*(```|~~~)/) || ['', '```'])[1] || '```'
      const code: string[] = []
      i++
      while (i < lines.length && !getLine(i).trim().startsWith(fenceChar)) {
        code.push(getLine(i))
        i++
      }
      i++ // 跳过闭合围栏
      html.push(`<pre><code>${escapeHtml(code.join('\n'))}</code></pre>`)
      continue
    }

    // 标题
    const heading = line.match(/^(#{1,6})\s+(.*)$/)
    if (heading) {
      const level = (heading[1] || '').length
      html.push(`<h${level}>${renderInline(heading[2] || '')}</h${level}>`)
      i++
      continue
    }

    // 分割线
    if (/^\s*(-{3,}|\*{3,}|_{3,})\s*$/.test(line)) {
      html.push('<hr>')
      i++
      continue
    }

    // 引用
    if (/^\s*>\s?/.test(line)) {
      const quote: string[] = []
      while (i < lines.length && /^\s*>\s?/.test(getLine(i))) {
        quote.push(getLine(i).replace(/^\s*>\s?/, ''))
        i++
      }
      html.push(`<blockquote>${quote.map(q => `<p>${renderInline(q)}</p>`).join('')}</blockquote>`)
      continue
    }

    // 表格
    if (line.trim().startsWith('|') && isTableSeparator(getLine(i + 1))) {
      const rows: string[][] = [parseTableRow(line)]
      i += 2 // 跳过表头行与分隔行
      while (i < lines.length && getLine(i).trim().startsWith('|')) {
        rows.push(parseTableRow(getLine(i)))
        i++
      }
      const header = rows[0] || []
      const body = rows.slice(1)
      html.push(
        '<div class="md-table-wrap"><table><thead><tr>' +
        header.map(h => `<th>${renderInline(h)}</th>`).join('') +
        '</tr></thead><tbody>' +
        body.map(row => '<tr>' + row.map(c => `<td>${renderInline(c)}</td>`).join('') + '</tr>').join('') +
        '</tbody></table></div>',
      )
      continue
    }

    // 无序列表
    if (/^\s*[-*+]\s+/.test(line)) {
      const items: string[] = []
      while (i < lines.length) {
        const l = getLine(i)
        if (/^\s*[-*+]\s+/.test(l)) {
          items.push(renderInline(l.replace(/^\s*[-*+]\s+/, '')))
          i++
        } else if (l.trim() === '' && /^\s*[-*+]\s+/.test(getLine(i + 1))) {
          i++
        } else {
          break
        }
      }
      html.push(`<ul>${items.map(item => `<li>${item}</li>`).join('')}</ul>`)
      continue
    }

    // 有序列表
    if (/^\s*\d+[.)]\s+/.test(line)) {
      const items: string[] = []
      while (i < lines.length) {
        const l = getLine(i)
        if (/^\s*\d+[.)]\s+/.test(l)) {
          items.push(renderInline(l.replace(/^\s*\d+[.)]\s+/, '')))
          i++
        } else if (l.trim() === '' && /^\s*\d+[.)]\s+/.test(getLine(i + 1))) {
          i++
        } else {
          break
        }
      }
      html.push(`<ol>${items.map(item => `<li>${item}</li>`).join('')}</ol>`)
      continue
    }

    // 段落（合并相邻非空非块起始行）
    const para: string[] = []
    while (i < lines.length) {
      const l = getLine(i)
      if (!l.trim()) break
      if (isFenceStart(l) || /^(#{1,6})\s/.test(l) || /^\s*>\s?/.test(l)) break
      if (/^\s*[-*+]\s+/.test(l) || /^\s*\d+[.)]\s+/.test(l)) break
      if (l.trim().startsWith('|') && isTableSeparator(getLine(i + 1))) break
      if (/^\s*(-{3,}|\*{3,}|_{3,})\s*$/.test(l)) break
      para.push(l)
      i++
    }
    const paraText = para.join('\n').replace(/\n/g, '<br>')
    html.push(`<p>${renderInline(paraText)}</p>`)
  }

  return html.join('\n')
}
