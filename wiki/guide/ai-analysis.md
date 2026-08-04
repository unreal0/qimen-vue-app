# AI 分析引擎

## 概述

AI 分析页面（AiAnalysisPage.vue）集成了大语言模型，实现自然语言交互式的奇门遁甲分析。用户可以用日常语言提问，AI 会基于当前盘面数据给出专业解读。

## 功能架构

```
用户提问
    ↓
构建 Prompt（系统提示词 + 盘面数据 + 用户问题）
    ↓
调用 LLM <GlossaryTooltip term="API" />（DeepSeek / 自定义模型）
    ↓
解析响应（推理过程 + 分析结果 + 标签）
    ↓
展示结果 + 保存历史
```

## 页面功能

### 交互式对话

- **快捷提问**：预设常见问题按钮（财运、事业、婚姻、健康等）
- **自由输入**：支持多行文本，Ctrl+Enter 发送
- **推理展示**：折叠式展示 AI 的推理过程（reasoning）
- **结果标签**：AI 自动提取关键词标签（#财运 #婚姻 等）

### 历史管理

- 本地存储所有分析记录
- 按标签/内容搜索
- 恢复历史对话
- 删除记录

### 消息操作

- 保存到本地历史
- 复制分析文本

## 模型配置

### 支持的模型

| 模型 | 说明 |
|------|------|
| DeepSeek V4 Flash | 快速推理，适合简单问题 |
| DeepSeek V4 Pro | 深度推理，适合复杂分析 |
| 自定义模型 | 支持任意 OpenAI 兼容 <GlossaryTooltip term="API" /> |

### 配置项

在设置页面 → AI 配置中设置：

| 配置 | 说明 |
|------|------|
| 模型选择 | DeepSeek 或自定义 |
| <GlossaryTooltip term="API" /> 地址 | 模型接口 URL |
| API Key | 认证密钥 |
| 设为默认 | 是否使用该模型作为默认 |

### 自定义模型

支持添加自定义 OpenAI 兼容模型：

1. 输入模型名称和 ID
2. 填写 <GlossaryTooltip term="API" /> 地址（如 `https://api.example.com/v1/chat/completions`）
3. 输入 API Key
4. 保存后即可使用

## 提示词系统

### 系统提示词

在设置页面 → 提示词中编辑，默认包含：

1. **角色定义**：你是道家正一派奇门遁甲分析师
2. **知识体系**：阴盘奇门遁甲的理论框架
3. **分析规范**：按五层次第、三纲法则进行分析
4. **输出格式**：结构化输出推理过程、结论、标签

### 预设模板

系统内置多个分析场景的提示词模板：

- 综合运势分析
- 婚姻感情分析
- 事业财运分析
- 健康疾病分析
- 出行安全分析

## 技术实现

### 请求格式

```typescript
interface ChatRequest {
  model: string
  messages: { role: string; content: string }[]
  stream?: boolean
  temperature?: number
}
```

### 响应处理

- 支持 streaming 和 non-streaming 两种模式
- 自动解析推理过程（reasoning_content）
- 提取分析结果和标签
- 错误处理和重试

### 数据安全

- API Key 存储在浏览器 localStorage
- 不上传到任何第三方服务器
- 历史记录仅保存在本地
