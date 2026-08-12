import { fileURLToPath, URL } from 'node:url'
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { extname, join, normalize, sep } from 'node:path'

import { defineConfig, type Plugin } from 'vite'
import vue from '@vitejs/plugin-vue'
import vueJsx from '@vitejs/plugin-vue-jsx'
import vueDevTools from 'vite-plugin-vue-devtools'

// 开发服务器下将 docs/ 作为静态资源目录暴露，
// 供 Tab5 文档阅读器以相对路径读取 docx/html/mhtml/pdf 等原始格式。
// 这些大文件不打进构建产物（Android 构建只保留 md）。
const docsRoot = fileURLToPath(new URL('./docs', import.meta.url))

function docsStaticPlugin(): Plugin {
  const MIME: Record<string, string> = {
    '.md': 'text/markdown; charset=utf-8',
    '.html': 'text/html; charset=utf-8',
    '.mhtml': 'application/x-mimearchive',
    '.pdf': 'application/pdf',
    '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  }
  const walk = (dir: string, base = ''): { name: string; rel: string }[] => {
    const out: { name: string; rel: string }[] = []
    for (const name of readdirSync(dir)) {
      const abs = join(dir, name)
      const rel = base ? `${base}/${name}` : name
      if (statSync(abs).isDirectory()) {
        out.push(...walk(abs, rel))
      } else {
        out.push({ name, rel })
      }
    }
    return out
  }
  return {
    name: 'docs-static',
    configureServer(server) {
      server.middlewares.use('/docs', (req, res, next) => {
        const url = req.url || ''
        const query = url.split('?')[1] || ''
        // 放行 Vite 自身的模块请求（如 import.meta.glob 生成的 ?import&raw 等），交给 Vite 处理
        if (/\b(import|raw|worker|url)\b/.test(query) || /[?&]t=\d+/.test(url)) {
          next()
          return
        }
        const rawUrl = url.split('?')[0]
        if (rawUrl === '/__list__') {
          const files = walk(docsRoot).filter(f => /\.(md|html|mhtml|pdf|docx)$/i.test(f.rel))
          res.setHeader('Content-Type', 'application/json; charset=utf-8')
          res.end(JSON.stringify(files))
          return
        }
        const decoded = decodeURIComponent(rawUrl).replace(/^\/+/, '')
        const abs = normalize(join(docsRoot, ...decoded.split('/')))
        if (!abs.startsWith(normalize(docsRoot))) {
          res.statusCode = 403
          res.end('Forbidden')
          return
        }
        try {
          const stat = statSync(abs)
          if (!stat.isFile()) {
            res.statusCode = 404
            res.end('Not Found')
            return
          }
          const ext = extname(abs).toLowerCase()
          res.setHeader('Content-Type', MIME[ext] || 'application/octet-stream')
          res.setHeader('Content-Length', String(stat.size))
          res.end(readFileSync(abs))
        } catch {
          res.statusCode = 404
          res.end('Not Found')
        }
      })
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    vue(),
    vueJsx(),
    vueDevTools(),
    docsStaticPlugin(),
  ],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url))
    },
  },
})
