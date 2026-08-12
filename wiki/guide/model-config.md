# AI 模型配置

## 概述

AI 分析功能支持 DeepSeek 官方模型与任意 OpenAI 兼容的自定义模型。配置入口位于 **设置 → AI 配置**，全部配置保存在浏览器 `localStorage`（键名 `qimenAiConfig`），密钥另有环境变量与后端接口两级兜底。

## 配置入口

设置页面（SettingsPage.vue）的「AI 配置」Tab 提供完整配置能力：

| 配置项 | 说明 |
|------|------|
| 模型选择 | 下拉选择 DeepSeek V4 Flash / V4 Pro 或自定义模型 |
| 设为默认 | 将当前模型标记为默认模型 |
| 自定义模型编辑 | 名称 / 模型 ID / OpenAI URL / Anthropic URL / API Key |
| DeepSeek API Key | 官方模型固定地址 `https://api.deepseek.com/v1` |
| 温度 | 采样温度 0~2，默认 0.7 |
| Token | 最大输出 token 数，默认 4096 |
| 超时(s) | 请求超时秒数，默认 60 |
| 推理 | 是否展示推理过程 |
| 测试 | 调用 `GET {apiUrl}/models` 验证连接 |

## 支持的模型

| 模型 | 说明 |
|------|------|
| DeepSeek V4 Flash | 快速推理，适合日常分析 |
| DeepSeek V4 Pro | 深度推理，适合复杂局盘 |
| 自定义模型 | 任意 OpenAI 兼容 API，内置示例 scnet / MiniMax-M2.5 |

### 内置自定义模型示例

```json
{
  "key": "custom_1",
  "label": "scnet",
  "modelId": "MiniMax-M2.5",
  "apiUrl": "https://api.scnet.cn/api/llm/v1",
  "anthropicUrl": "https://api.scnet.cn/api/llm/anthropic",
  "apiKey": ""
}
```

## 密钥解析优先级

由 `src/utils/aiConfigResolver.ts` 统一解析，优先级从高到低：

1. **localStorage**：用户在设置页填写的配置（默认存储）
2. **环境变量**：Vite 构建时注入（`VITE_DEEPSEEK_API_KEY` / `VITE_CUSTOM_MODEL_API_KEY`）
3. **后端接口**：配置 `VITE_AI_CONFIG_BACKEND_URL` 后，从 `/api/ai-config` 拉取（带内存缓存）

```
localStorage（用户填写） > 环境变量（.env 注入） > 后端接口（集中管理）
```

### 环境变量配置

在项目根目录创建 `.env`（已被 `.gitignore` 忽略，不会提交到仓库）：

```bash
VITE_DEEPSEEK_API_KEY=sk-xxx
VITE_CUSTOM_MODEL_API_KEY=sk-xxx
```

### 后端兜底

配置了 `VITE_AI_CONFIG_BACKEND_URL` 后，`resolveActiveApiKey` 在本地无密钥时会请求 `${base}/api/ai-config`，接口返回结构需符合 `AiConfigShape`：

```typescript
interface AiConfigShape {
  model: string
  defaultModel: string
  deepseekApiKey: string
  customModels: { key: string; label: string; modelId: string; apiUrl: string; anthropicUrl: string; apiKey: string }[]
  temperature: number
  maxTokens: number
  timeout: number
  reasoning: boolean
}
```

## 请求链路

AI 分析页（AiAnalysisPage.vue）按 OpenAI 兼容协议调用：

```
POST {apiUrl}/chat/completions
Authorization: Bearer {apiKey}
```

- `stream: true` 流式输出
- 解析 `choices[0].delta.content` 为正文
- 解析 `choices[0].delta.reasoning_content` 为推理过程（折叠展示）

## 数据安全

- API Key 仅存于浏览器 localStorage
- 不上传任何第三方服务器（后端兜底为可选，自行部署）
- 历史记录仅保存在本地
