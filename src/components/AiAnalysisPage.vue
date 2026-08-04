<template>
  <div class="ai-page">
    <!-- Header -->
    <div class="ai-header">
      <button class="ai-back-btn" @click="goBack">← 返回</button>
      <h2>🤖 AI 奇门分析</h2>
      <button class="ai-history-btn" @click="showHistory = !showHistory">📜 历史({{ historyRecords.length }})</button>
    </div>

    <!-- Messages -->
    <div class="ai-messages" ref="messagesRef">
      <div v-for="(msg, idx) in messages" :key="idx" class="ai-msg" :class="'msg-' + msg.role">
        <div class="msg-bubble">
          <div class="msg-sender">{{ msg.role === 'user' ? '我' : 'AI 分析师' }}</div>
          <div v-if="msg.role === 'user'" class="msg-text" style="white-space:pre-wrap">{{ msg.content }}</div>
          <template v-if="msg.role === 'assistant'">
            <div v-if="msg.reasoning" class="reasoning-block">
              <div class="reasoning-header" @click="msg.showReasoning = !msg.showReasoning">
                <span>{{ msg.showReasoning ? '▼' : '▶' }} 推理过程</span>
              </div>
              <div v-if="msg.showReasoning" class="reasoning-body" style="white-space:pre-wrap">{{ msg.reasoning }}</div>
            </div>
            <div class="result-block" style="white-space:pre-wrap">{{ msg.content }}</div>
            <div v-if="msg.tags && msg.tags.length > 0" class="tag-list">
              <span v-for="t in msg.tags" :key="t" class="tag-pill">#{{ t }}</span>
            </div>
            <div class="msg-actions">
              <button class="msg-action-btn" @click="saveToHistory(msg)">💾 保存</button>
              <button class="msg-action-btn" @click="copyText(msg.content)">📋 复制</button>
            </div>
          </template>
          <div v-if="msg.role === 'loading'" class="msg-text typing-dots">
            <span>分析中</span><span class="dot1">.</span><span class="dot2">.</span><span class="dot3">.</span>
          </div>
        </div>
      </div>
    </div>

    <!-- Input -->
    <div class="ai-input-area">
      <!-- 场景多选：移到分析附近 -->
      <div class="scenario-multi-select">
        <span class="scenario-multi-label">📌 测项</span>
        <label
          v-for="sc in scenarioOptions"
          :key="sc.id"
          class="scenario-multi-chip"
          :class="{ active: selectedScenarios.includes(sc.id) }"
        >
          <input
            type="checkbox"
            :value="sc.id"
            v-model="selectedScenarios"
            class="sr-only"
          />
          <span>{{ sc.icon }}</span>
          <span>{{ sc.label }}</span>
        </label>
      </div>
      <div class="quick-questions">
        <span class="qq-label">快捷:</span>
        <button v-for="qq in quickQuestions" :key="qq" class="qq-btn" @click="appendQuestion(qq)" :disabled="sending">{{ qq }}</button>
      </div>
      <textarea
        ref="inputRef"
        v-model="inputText"
        class="ai-textarea"
        :placeholder="inputPlaceholder"
        rows="4"
        @keydown.ctrl.enter="sendMessage"
      ></textarea>
      <div class="ai-input-bar">
        <span class="input-hint">Ctrl+Enter 发送</span>
        <button class="ai-send-btn" @click="sendMessage" :disabled="sending || !inputText.trim()">{{ sending ? '发送中...' : '发送' }}</button>
      </div>
    </div>

    <!-- History Panel -->
    <div v-if="showHistory" class="history-overlay" @click.self="showHistory = false">
      <div class="history-panel">
        <div class="history-header">
          <h3>📜 分析历史</h3>
          <input v-model="historySearch" class="history-search" placeholder="🔍 搜索标签或内容...">
        </div>
        <div class="history-list">
          <div
            v-for="rec in filteredHistory"
            :key="rec.id"
            class="history-item"
            @click="restoreHistory(rec)"
          >
            <div class="history-meta">
              <span class="history-time">{{ rec.datetime }}</span>
              <span class="history-preview">{{ rec.question.slice(0, 40) }}...</span>
            </div>
            <div class="history-tags">
              <span v-for="t in rec.tags" :key="t" class="tag-pill sm">#{{ t }}</span>
            </div>
            <button class="history-del" @click.stop="deleteHistory(rec.id)">✕</button>
          </div>
          <div v-if="filteredHistory.length === 0" class="history-empty">暂无记录</div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, nextTick } from 'vue'
import { useRouter } from 'vue-router'
import { analyzeSingle, sixFamilyJointAnalysis } from '../utils/sixFamilyAggregator'
import { wangFenglinSixFamilyAdapter } from '../utils/wangFenglinAdapter'
import { liurenSixFamilyAdapter } from '../utils/liurenAdapter'
import { SCENARIOS } from '../utils/scenarioConfig'
import { resolveActiveApiKey } from '../utils/aiConfigResolver'
import type { SixFamilyInput, SixFamilyResult } from '../utils/analysisTypes'

const router = useRouter()
const messagesRef = ref<HTMLElement | null>(null)
const inputRef = ref<HTMLTextAreaElement | null>(null)
const inputText = ref('')
const inputPlaceholder = '正在加载排盘信息...'
const sending = ref(false)
const showHistory = ref(false)
const historySearch = ref('')

// 多选场景
const scenarioOptions = SCENARIOS
const selectedScenarios = ref<string[]>(['stock'])

interface AiMessage {
  role: 'user' | 'assistant' | 'loading'
  content: string
  reasoning?: string
  showReasoning?: boolean
  tags?: string[]
  saved?: boolean
}

const messages = ref<AiMessage[]>([])

const quickQuestions = ['帮我看财运', '帮我看事业', '帮我看婚姻', '帮我看健康', '帮我看学业', '帮我看近期运势', '帮我看今日A股行情', '🔮 六家合断']

function appendQuestion(q: string) {
  inputText.value += (inputText.value ? '\n' : '') + q
  inputRef.value?.focus()
}

interface AnalysisRecord {
  id: string
  datetime: string
  question: string
  reasoning: string
  response: string
  tags: string[]
  shiPanSnapshot: string
}

const historyRecords = ref<AnalysisRecord[]>([])

const TAG_KEYWORDS: Record<string, string[]> = {
  '财运': ['财运', '生门', '戊', '财', '投资', '利润', '破财', '赚'],
  '事业': ['事业', '开门', '值符', '职场', '工作', '升职', '老板', '官'],
  '婚姻': ['婚姻', '六合', '乙庚', '妻', '夫', '感情', '婚恋', '恋爱'],
  '健康': ['健康', '天芮', '病', '天心', '医', '手术', '血光', '康复'],
  '学业': ['学业', '天辅', '考试', '文昌', '丁奇', '景门', '学习'],
  '官非': ['官司', '惊门', '白虎', '诉讼', '刑狱', '法院', '纠纷'],
  '桃花': ['桃花', '天蓬', '玄武', '暧昧', '第三者', '情人'],
  '出行': ['出行', '九天', '马星', '迁移', '远行', '出国', '旅游'],
  '小人': ['小人', '腾蛇', '玄武', '被骗', '暗算', '陷害', '口舌'],
  '贵人': ['贵人', '值符', '太阴', '相助', '庇护', '靠山', '帮助'],
}

function autoGenTags(text: string): string[] {
  const tags = new Set<string>()
  for (const [tag, keywords] of Object.entries(TAG_KEYWORDS)) {
    for (const kw of keywords) {
      if (text.includes(kw)) { tags.add(tag); break }
    }
  }
  return Array.from(tags)
}

function formatTime(): string {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
}

async function sendMessage() {
  if (sending.value || !inputText.value.trim()) return
  const userContent = inputText.value
  inputText.value = ''
  sending.value = true

  messages.value.push({ role: 'user', content: userContent, showReasoning: false })

  // —— 六家合断快捷入口 ——
  if (userContent.includes('六家合断')) {
    const loadingIdx = messages.value.push({ role: 'loading', content: '', showReasoning: false }) - 1
    scrollToBottom()
    try {
      const resultText = await runSixFamilyLocal()
      messages.value.splice(loadingIdx, 1)
      const tags = ['六家合断', 'AI分析']
      messages.value.push({
        role: 'assistant', content: resultText, reasoning: '', showReasoning: false, tags,
      })
    } catch (err: any) {
      messages.value.splice(loadingIdx, 1)
      messages.value.push({ role: 'assistant', content: `❌ 六家合断分析失败：${err.message}`, reasoning: '', showReasoning: false })
    }
    sending.value = false
    scrollToBottom()
    return
  }

  const loadingIdx = messages.value.push({ role: 'loading', content: '', showReasoning: false }) - 1
  scrollToBottom()

  try {
    const aiCfg = JSON.parse(localStorage.getItem('qimenAiConfig') || '{}')
    const modelKey = aiCfg.model || 'deepseek-v4-flash'
    const customModels = aiCfg.customModels || []
    let apiUrl = 'https://api.deepseek.com/v1'
    let apiKey = await resolveActiveApiKey(modelKey, aiCfg)
    let modelId = 'DeepSeek-V4-Flash'
    if (modelKey.startsWith('custom_')) {
      const cm = customModels.find((c: any) => c.key === modelKey)
      if (cm) { apiUrl = (cm.apiUrl || 'https://api.scnet.cn/api/llm/v1').replace(/\/+$/, ''); apiKey = cm.apiKey; modelId = cm.modelId }
    } else {
      modelId = modelKey === 'deepseek-v4-pro' ? 'DeepSeek-V4-Pro' : 'DeepSeek-V4-Flash'
    }
    const temperature = aiCfg.temperature ?? 0.7
    const maxTokens = aiCfg.maxTokens ?? 4096

    const res = await fetch(`${apiUrl}/chat/completions`, {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: modelId,
        messages: [
          { role: 'system', content: '你是一位专业的奇门遁甲分析师。你会根据用户提供的排盘信息进行详细分析，包括：1）四害排查 2）用神定位 3）旺衰分析 4）生克关系 5）多场景判断 6）调理建议。分析过程要展示推理步骤，结论要清晰实用。请用中文回答。' },
          ...messages.value.filter(m => m.role !== 'loading').map(m => ({ role: m.role, content: m.role === 'assistant' && m.reasoning ? `${m.reasoning}\n\n${m.content}` : m.content }))
        ],
        stream: true,
        temperature,
        max_tokens: maxTokens,
      })
    })

    if (!res.ok) {
      const errText = await res.text().catch(() => '')
      throw new Error(`API ${res.status}: ${errText.slice(0, 200)}`)
    }

    const reader = res.body?.getReader()
    if (!reader) throw new Error('无法读取响应流')

    const decoder = new TextDecoder()
    let fullContent = ''
    let fullReasoning = ''
    let isReasoning = true
    let buffer = ''

    messages.value.splice(loadingIdx, 1)
    const msgIdx = messages.value.push({
      role: 'assistant', content: '', reasoning: '', showReasoning: false, tags: []
    }) - 1

    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      buffer += decoder.decode(value, { stream: true })
      const lines = buffer.split('\n')
      buffer = lines.pop() || ''
      for (const line of lines) {
        if (!line.startsWith('data: ')) continue
        const jsonStr = line.slice(6).trim()
        if (!jsonStr || jsonStr === '[DONE]') continue
        try {
          const parsed = JSON.parse(jsonStr)
          const delta = parsed.choices?.[0]?.delta
          if (!delta) continue
          const rc = delta.reasoning_content
          const cc = delta.content
          if (rc) {
            fullReasoning += rc
            isReasoning = true
          }
          if (cc) {
            if (isReasoning && fullContent.length === 0 && fullReasoning.length > 0) isReasoning = false
            fullContent += cc
          }
          const cur = messages.value[msgIdx]!
          messages.value[msgIdx] = {
            role: cur.role,
            content: fullContent,
            reasoning: fullReasoning,
            showReasoning: false,
          }
          scrollToBottom()
        } catch { /* skip parse error */ }
      }
    }

    // Auto tag
    const tags = autoGenTags(fullContent + fullReasoning)
    const cur2 = messages.value[msgIdx]!
    messages.value[msgIdx] = { role: cur2.role, content: cur2.content, reasoning: cur2.reasoning, tags, showReasoning: fullReasoning.length > 0 }

  } catch (err: any) {
    messages.value.splice(loadingIdx, 1)
    messages.value.push({ role: 'assistant', content: `❌ 分析失败：${err.message}`, reasoning: '', showReasoning: false })
  }
  sending.value = false
  scrollToBottom()
}

function scrollToBottom() {
  nextTick(() => {
    if (messagesRef.value) messagesRef.value.scrollTop = messagesRef.value.scrollHeight
  })
}

function saveToHistory(msg: AiMessage) {
  if (msg.saved) return
  const rec: AnalysisRecord = {
    id: Date.now().toString(),
    datetime: formatTime(),
    question: msg.content,
    reasoning: msg.reasoning || '',
    response: msg.content,
    tags: msg.tags || [],
    shiPanSnapshot: localStorage.getItem('qimenAiInput') || '',
  }
  historyRecords.value.unshift(rec)
  localStorage.setItem('qimenAiHistory', JSON.stringify(historyRecords.value))
  msg.saved = true
}

function deleteHistory(id: string) {
  historyRecords.value = historyRecords.value.filter(r => r.id !== id)
  localStorage.setItem('qimenAiHistory', JSON.stringify(historyRecords.value))
}

function restoreHistory(rec: AnalysisRecord) {
  messages.value = [
    { role: 'user', content: rec.question, showReasoning: false },
    { role: 'assistant', content: rec.response, reasoning: rec.reasoning, showReasoning: true, tags: rec.tags, saved: true }
  ]
  showHistory.value = false
  scrollToBottom()
}

function copyText(text: string) {
  navigator.clipboard?.writeText(text).catch(() => {})
}

/** 从 localStorage 读取排盘数据，运行六家合断本地分析 */
async function runSixFamilyLocal(): Promise<string> {
  const raw = localStorage.getItem('qimenAiInput')
  if (!raw) throw new Error('未找到排盘数据，请先在排盘页面生成时盘')

  let inputData: any
  try { inputData = JSON.parse(raw) } catch { throw new Error('排盘数据格式错误') }

  const shiPanText = (inputData.shiPanContent || '').trim()
  if (!shiPanText) throw new Error('排盘内容为空')

  // 尝试从 shiPanContent 提取宫位信息
  // 格式示例: "巽宫：玄武 戊[临] 任 壬[绝] 景 壬刑加墓 暗干己"
  const gongLines = shiPanText.split('\n').filter((l: string) => l.includes('宫：'))
  const palaces = gongLines.map((line: string) => {
    const nameMatch = line.match(/^([\u4e00-\u9fa5]{1,2})宫/)
    const name = nameMatch ? `${nameMatch[1]}宫` : '未知'
    const parts = line.replace(/^[\u4e00-\u9fa5]{1,2}宫[：:]\s*/, '').trim().split(/\s+/)
    const shen = parts[0] || ''
    const tianGan = (parts[1] || '').replace(/\[.*?\]/g, '').split('').filter((c: string) => '甲乙丙丁戊己庚辛壬癸'.includes(c))
    const xing = parts[2]?.startsWith('天') ? parts[2] : ''
    const diGan = (parts[3] || '').replace(/\[.*?\]/g, '').split('').filter((c: string) => '甲乙丙丁戊己庚辛壬癸'.includes(c))
    const men = parts[4] || ''
    const specialStatus: string[] = []
    if (line.includes('空亡')) specialStatus.push('空亡')
    if (line.includes('马星')) specialStatus.push('马星')
    const jixingStatus: string[] = []
    if (line.includes('刑')) jixingStatus.push(line.includes('刑') ? '击刑' : '')
    const rumuStatus: string[] = []
    if (line.includes('墓')) rumuStatus.push('入墓')
    const anGanMatch = line.match(/暗干[：:]\s*(\S+)/)
    const anGan = anGanMatch ? anGanMatch[1] : ''
    return { name, element: '', shen, tianGan, xing, diGan, men, anGan, specialStatus, jixingStatus, rumuStatus, xingjiamuStatus: [] }
  })

  // 提取基础信息
  const juMatch = shiPanText.match(/(\S+局)/)
  const moonMatch = shiPanText.match(/月令[：:]\s*(\S+)/)
  const zhiFuMatch = shiPanText.match(/值符[：:]\s*(\S+)/)
  const zhiShiMatch = shiPanText.match(/值使[：:]\s*(\S+)/)
  const voidMatch = shiPanText.match(/空亡[：:]\s*(\S+)/)
  const horseMatch = shiPanText.match(/马星[：:]\s*(\S+)/)
  const fourMatch = shiPanText.match(/四柱[：:]\s*(\S+)/)

  const fourStr = (fourMatch?.[1] || '').split(/[\s,，]+/).filter(Boolean)
  const monthZhi = fourStr[1]?.charAt(1) || ''
  const zhiIdx = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥']
  const monthNum = zhiIdx.indexOf(monthZhi)
  // 月令五行：寅卯月木、巳午月火、申酉月金、亥子月水、辰戌丑未月土
  const moonElement = monthNum >= 2 && monthNum <= 3 ? '木'
    : monthNum >= 4 && monthNum <= 5 ? '火'
    : monthNum >= 6 && monthNum <= 7 ? '土'
    : monthNum >= 8 && monthNum <= 9 ? '金'
    : monthNum >= 10 && monthNum <= 11 ? '水' : '土'

  const input: SixFamilyInput = {
    palaces: palaces as any,
    fourPillars: {
      year: fourStr[0] || '',
      month: fourStr[1] || '',
      day: fourStr[2] || '',
      hour: fourStr[3] || '',
    },
    ju: juMatch?.[1] || '',
    valueStar: zhiFuMatch?.[1] || '',
    starLocation: zhiFuMatch?.[1]?.match(/\d+/)?.[0] || 0,
    valueDoor: zhiShiMatch?.[1] || '',
    doorLocation: zhiShiMatch?.[1]?.match(/\d+/)?.[0] || 0,
    voidSpace: { stem: '', branches: voidMatch?.[1]?.replace('空', '') || '' },
    horseStar: horseMatch?.[1] || '',
    moonElement,
    scenarioIds: selectedScenarios.value.length > 0 ? selectedScenarios.value : ['stock'],
    measureMode: inputData.measureMode || 'self',
  }

  const result = sixFamilyJointAnalysis(input, '标的', 'single')
  return result.text || '分析完成'
}

const filteredHistory = computed(() => {
  const q = historySearch.value.toLowerCase()
  if (!q) return historyRecords.value
  return historyRecords.value.filter(r =>
    r.tags.some(t => t.includes(q)) ||
    r.question.toLowerCase().includes(q) ||
    r.response.toLowerCase().includes(q) ||
    r.reasoning.toLowerCase().includes(q)
  )
})

function goBack() { router.push('/') }

onMounted(() => {
  // Load history
  try {
    const saved = localStorage.getItem('qimenAiHistory')
    if (saved) historyRecords.value = JSON.parse(saved)
  } catch {}

  // Load input data
  try {
    const inputData = JSON.parse(localStorage.getItem('qimenAiInput') || '{}')
    const shiPan = inputData.shiPanContent || ''
    const prompt = inputData.defaultPrompt || ''
    if (shiPan) {
      inputText.value = prompt
        ? `${prompt}\n\n=== 排盘数据 ===\n${shiPan}`
        : `请分析以下奇门遁甲排盘：\n\n${shiPan}`
    }
  } catch {}
})
</script>

<style scoped>
.ai-page {
  display: flex;
  flex-direction: column;
  height: 100vh;
  background: #f5f0e8;
  font-family: Arial, sans-serif;
}
.ai-header {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 16px;
  background: #c8a96e;
  color: #fff;
  flex-shrink: 0;
}
.ai-header h2 {
  margin: 0;
  flex: 1;
  font-size: 16px;
  text-align: center;
}
.ai-back-btn, .ai-history-btn {
  background: none;
  border: 1px solid rgba(255,255,255,0.4);
  color: #fff;
  padding: 6px 14px;
  border-radius: 6px;
  cursor: pointer;
  font-size: 13px;
  white-space: nowrap;
}
.ai-back-btn:hover, .ai-history-btn:hover {
  background: rgba(255,255,255,0.15);
}
.ai-messages {
  flex: 1;
  overflow-y: auto;
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.ai-msg {
  display: flex;
  flex-direction: column;
}
.msg-user { align-items: flex-end; }
.msg-assistant { align-items: flex-start; }
.msg-bubble {
  width: 100%;
  box-sizing: border-box;
  padding: 12px 16px;
  border-radius: 12px;
  font-size: 13px;
  line-height: 1.6;
  box-shadow: 0 1px 3px rgba(0,0,0,0.08);
}
.msg-user .msg-bubble {
  background: #a19851;
  color: #fff;
  border-bottom-right-radius: 4px;
}
.msg-assistant .msg-bubble {
  background: #fff;
  color: #333;
  border-bottom-left-radius: 4px;
  border: 1px solid #e0d5c5;
}
.msg-sender {
  font-size: 11px;
  font-weight: 600;
  margin-bottom: 4px;
  opacity: 0.7;
}
.msg-text { white-space: pre-wrap; }

/* Reasoning */
.reasoning-block {
  margin-bottom: 10px;
  border: 1px solid #e8dcc8;
  border-radius: 8px;
  overflow: hidden;
  background: #faf8f0;
}
.reasoning-header {
  padding: 6px 10px;
  font-size: 12px;
  font-weight: 600;
  color: #8a7f46;
  cursor: pointer;
  background: #f8f5eb;
  user-select: none;
}
.reasoning-body {
  padding: 8px 10px;
  font-size: 12px;
  color: #666;
  line-height: 1.6;
  border-top: 1px solid #ede6d6;
  max-height: 300px;
  overflow-y: auto;
}
.result-block {
  font-size: 13px;
  line-height: 1.7;
}
.tag-list {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  margin-top: 8px;
}
.tag-pill {
  font-size: 11px;
  padding: 2px 8px;
  border-radius: 10px;
  background: #e8f5e9;
  color: #2e7d32;
  font-weight: 600;
}
.tag-pill.sm { font-size: 10px; padding: 1px 6px; }
.msg-actions {
  display: flex;
  gap: 6px;
  margin-top: 8px;
}
.msg-action-btn {
  padding: 4px 12px;
  border: 1px solid #e0d5c5;
  border-radius: 4px;
  background: #faf8f0;
  cursor: pointer;
  font-size: 11px;
  color: #666;
}
.msg-action-btn:hover { background: #f0ece0; }

/* Loading dots */
.typing-dots { font-size: 14px; color: #999; }
.dot1 { animation: blink 1.4s infinite; }
.dot2 { animation: blink 1.4s 0.2s infinite; }
.dot3 { animation: blink 1.4s 0.4s infinite; }
@keyframes blink { 0%, 80%, 100% { opacity: 0; } 40% { opacity: 1; } }

/* Input */
.quick-questions {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-bottom: 8px;
  flex-wrap: wrap;
}
.qq-label {
  font-size: 11px;
  color: #999;
  flex-shrink: 0;
}
.qq-btn {
  padding: 4px 12px;
  border: 1px solid #c8a96e;
  border-radius: 14px;
  background: #fefcf3;
  color: #8a7f46;
  font-size: 12px;
  cursor: pointer;
  white-space: nowrap;
  transition: all 0.15s;
}
.qq-btn:hover:not(:disabled) {
  background: #c8a96e;
  color: #fff;
}
.qq-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
.ai-input-area {
  flex-shrink: 0;
  padding: 12px 16px;
  background: #fff;
  border-top: 1px solid #e0d5c5;
}

/* 场景多选 */
.scenario-multi-select {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-bottom: 8px;
  flex-wrap: wrap;
}
.scenario-multi-label {
  font-size: 12px;
  color: #8a7f46;
  font-weight: 600;
  margin-right: 4px;
}
.scenario-multi-chip {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  padding: 3px 10px;
  border: 1px solid #ddd;
  border-radius: 14px;
  background: #faf8f0;
  font-size: 12px;
  cursor: pointer;
  transition: all 0.15s;
  user-select: none;
}
.scenario-multi-chip.active {
  background: #c8a96e;
  color: #fff;
  border-color: #c8a96e;
}
.scenario-multi-chip:hover:not(.active) {
  border-color: #c8a96e;
  background: #fefcf3;
}
.sr-only {
  position: absolute;
  width: 1px; height: 1px;
  overflow: hidden;
  clip: rect(0,0,0,0);
}
.ai-textarea {
  width: 100%;
  padding: 10px;
  border: 1px solid #ddd;
  border-radius: 8px;
  font-size: 13px;
  font-family: inherit;
  resize: vertical;
  box-sizing: border-box;
  line-height: 1.5;
  outline: none;
}
.ai-textarea:focus { border-color: #c8a96e; }
.ai-input-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 6px;
}
.input-hint { font-size: 11px; color: #aaa; }
.ai-send-btn {
  padding: 8px 24px;
  border: none;
  border-radius: 6px;
  background: #c8a96e;
  color: #fff;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
}
.ai-send-btn:hover { background: #b8944e; }
.ai-send-btn:disabled { background: #ddd; cursor: not-allowed; }

/* History */
.history-overlay {
  position: fixed;
  top: 0; left: 0; right: 0; bottom: 0;
  background: rgba(0,0,0,0.4);
  z-index: 2000;
  display: flex;
  justify-content: flex-end;
}
.history-panel {
  width: 360px;
  max-width: 90%;
  height: 100%;
  background: #fff;
  display: flex;
  flex-direction: column;
  box-shadow: -4px 0 20px rgba(0,0,0,0.15);
}
.history-header {
  padding: 16px;
  border-bottom: 1px solid #eee;
}
.history-header h3 { margin: 0 0 10px 0; font-size: 15px; }
.history-search {
  width: 100%;
  padding: 8px 10px;
  border: 1px solid #ddd;
  border-radius: 6px;
  font-size: 13px;
  box-sizing: border-box;
}
.history-list {
  flex: 1;
  overflow-y: auto;
  padding: 8px;
}
.history-item {
  padding: 10px 12px;
  border: 1px solid #eee;
  border-radius: 8px;
  margin-bottom: 6px;
  cursor: pointer;
  position: relative;
  transition: background 0.15s;
}
.history-item:hover { background: #faf8f0; }
.history-meta { display: flex; gap: 8px; font-size: 12px; }
.history-time { color: #c8a96e; font-weight: 600; white-space: nowrap; }
.history-preview { color: #888; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.history-tags { margin-top: 4px; }
.history-del {
  position: absolute;
  top: 6px; right: 6px;
  background: none;
  border: none;
  color: #ccc;
  cursor: pointer;
  font-size: 14px;
}
.history-del:hover { color: #e53935; }
.history-empty { text-align: center; color: #999; padding: 40px 0; }

/* 六家合断标签突出 */
.tag-pill:is(.six-family-tag) {
  background: #e8d5b5 !important;
  color: #6b4f2a !important;
  font-weight: 700 !important;
}
</style>
