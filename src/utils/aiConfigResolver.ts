/**
 * AI 配置密钥解析工具
 *
 * 密钥获取优先级：localStorage（默认存储） > 环境变量（备份） > 后端接口（可选备份）
 * - localStorage：用户在设置页手动填写，始终为默认存储
 * - 环境变量：Vite 构建时注入（VITE_DEEPSEEK_API_KEY / VITE_CUSTOM_MODEL_API_KEY），
 *   存放在本地 .env 文件中（已被 .gitignore 忽略，不会提交到仓库）
 * - 后端接口：可选备份，配置 VITE_AI_CONFIG_BACKEND_URL 后启用，
 *   从后端 /api/ai-config 拉取配置（带内存缓存），适合集中管理密钥的场景
 */

interface CustomModelEntry {
  key: string
  label: string
  modelId: string
  apiUrl: string
  anthropicUrl: string
  apiKey: string
}

export interface AiConfigShape {
  model: string
  defaultModel: string
  deepseekApiKey: string
  customModels: CustomModelEntry[]
  temperature: number
  maxTokens: number
  timeout: number
  reasoning: boolean
}

const STORAGE_KEY = 'qimenAiConfig'

let backendCache: Partial<AiConfigShape> | null = null

/** 从 localStorage 读取 AI 配置（默认存储，可能为空对象） */
export function loadLocalAiConfig(): Partial<AiConfigShape> {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}') as Partial<AiConfigShape>
  } catch {
    return {}
  }
}

/** 从环境变量读取备份密钥（Vite 构建时注入） */
export function envApiKeyFor(modelKey: string): string {
  if (modelKey.startsWith('custom_')) {
    return import.meta.env.VITE_CUSTOM_MODEL_API_KEY || ''
  }
  return import.meta.env.VITE_DEEPSEEK_API_KEY || ''
}

/** 从后端接口拉取备份配置（可选，需配置 VITE_AI_CONFIG_BACKEND_URL；带内存缓存） */
async function fetchBackendConfig(): Promise<Partial<AiConfigShape>> {
  const base = import.meta.env.VITE_AI_CONFIG_BACKEND_URL
  if (!base) return {}
  if (backendCache) return backendCache
  try {
    const res = await fetch(`${base.replace(/\/+$/, '')}/api/ai-config`, {
      signal: AbortSignal.timeout(5000)
    })
    if (!res.ok) return {}
    backendCache = (await res.json()) as Partial<AiConfigShape>
    return backendCache
  } catch {
    return {}
  }
}

/**
 * 解析当前激活模型的 API Key
 * 优先级：localStorage 用户填写 > 环境变量 > 后端接口
 */
export async function resolveActiveApiKey(
  modelKey: string,
  localCfg: Partial<AiConfigShape> = loadLocalAiConfig()
): Promise<string> {
  if (modelKey.startsWith('custom_')) {
    const cm = (localCfg.customModels || []).find((c) => c.key === modelKey)
    if (cm?.apiKey) return cm.apiKey
    const envKey = envApiKeyFor('custom_')
    if (envKey) return envKey
    const backend = await fetchBackendConfig()
    return backend.customModels?.find((c) => c.key === modelKey)?.apiKey || ''
  }
  if (localCfg.deepseekApiKey) return localCfg.deepseekApiKey
  const envKey = envApiKeyFor('deepseek')
  if (envKey) return envKey
  const backend = await fetchBackendConfig()
  return backend.deepseekApiKey || ''
}
