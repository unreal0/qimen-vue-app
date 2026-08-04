<template>
  <div class="settings-container">
    <h2>设置</h2>

    <div class="tab-bar">
      <button :class="['tab-btn', { active: activeTab === 'paiPan' }]" @click="activeTab = 'paiPan'">排盘设置</button>
      <button :class="['tab-btn', { active: activeTab === 'ai' }]" @click="activeTab = 'ai'">AI 配置</button>
      <button :class="['tab-btn', { active: activeTab === 'prompt' }]" @click="activeTab = 'prompt'">提示词</button>
    </div>

    <!-- 排盘设置 -->
    <div v-show="activeTab === 'paiPan'" class="settings-form">
      <div class="setting-item">
        <label for="solar-time">真太阳时:</label>
        <input type="checkbox" id="solar-time" v-model="settings.useSolarTime">
      </div>

      <div class="setting-item" v-if="settings.useSolarTime">
        <label for="longitude">默认经度:</label>
        <input type="number" id="longitude" v-model.number="settings.longitude" step="0.1" min="-180" max="180">
      </div>

      <div class="setting-item">
        <label for="tian-di-hu">天门地户:</label>
        <input type="checkbox" id="tian-di-hu" v-model="settings.showTianDiHu">
      </div>

      <div class="setting-item">
        <label for="ke-pan">刻盘:</label>
        <input type="checkbox" id="ke-pan" v-model="settings.useKePan">
      </div>

      <div class="setting-item">
        <label for="ke-pan-interval">刻盘间隔:</label>
        <select id="ke-pan-interval" v-model="settings.kePanInterval" :disabled="!settings.useKePan">
          <option value="5">5分钟</option>
          <option value="6">6分钟</option>
          <option value="10">10分钟</option>
          <option value="12">12分钟</option>
          <option value="15">15分钟</option>
        </select>
      </div>

      <div class="setting-item">
        <label for="changsheng-status">长生状态:</label>
        <input type="checkbox" id="changsheng-status" v-model="settings.showChangshengStatus">
      </div>

      <div class="setting-item">
        <label for="one-screen-mode">一屏显示:</label>
        <input type="checkbox" id="one-screen-mode" v-model="settings.oneScreenMode">
      </div>

      <div class="setting-item">
        <label for="show-timeflow">时间流默认显示:</label>
        <input type="checkbox" id="show-timeflow" v-model="settings.showTimeFlow">
      </div>

      <div class="setting-actions">
        <button @click="resetToDefaults" class="reset-btn">恢复默认</button>
        <button @click="goBack" class="back-btn">返回</button>
      </div>
    </div>

    <!-- AI 配置 -->
    <div v-show="activeTab === 'ai'" class="settings-form">
      <div class="setting-item">
        <label for="ai-model">模型:</label>
        <div class="model-select-wrap">
          <select id="ai-model" v-model="aiConfig.model" @change="onModelChange">
            <optgroup label="DeepSeek">
              <option value="deepseek-v4-flash">DeepSeek V4 Flash</option>
              <option value="deepseek-v4-pro">DeepSeek V4 Pro</option>
            </optgroup>
            <optgroup label="自定义">
              <option v-for="m in aiConfig.customModels" :key="m.key" :value="m.key">{{ m.label }}</option>
            </optgroup>
          </select>
          <span v-if="aiConfig.model === aiConfig.defaultModel" class="default-badge">⭐ 默认</span>
        </div>
      </div>

      <div class="setting-item">
        <button v-if="aiConfig.model !== aiConfig.defaultModel" class="set-default-btn" @click="aiConfig.defaultModel = aiConfig.model">设为默认模型</button>
        <span v-else style="color:#999;font-size:12px">当前即为默认模型</span>
      </div>

      <!-- 自定义模型: 选中条目时显示编辑区 -->
      <template v-if="currentCustom">
        <div class="custom-section">
          <div class="custom-section-title">
            <span>{{ currentCustom.label }}</span>
            <button class="remove-btn" @click="removeCustomModel(aiConfig.model)">删除</button>
          </div>
          <div class="setting-item">
            <label>名称:</label>
            <input type="text" v-model="currentCustom.label" class="input-wide" placeholder="scnet">
          </div>
          <div class="setting-item">
            <label>模型 ID:</label>
            <input type="text" v-model="currentCustom.modelId" class="input-wide" placeholder="MiniMax-M2.5">
          </div>
          <div class="setting-item">
            <label>OpenAI URL:</label>
            <input type="text" v-model="currentCustom.apiUrl" class="input-wide" placeholder="https://api.scnet.cn/api/llm/v1">
          </div>
          <div class="setting-item">
            <label>Anthropic URL:</label>
            <input type="text" v-model="currentCustom.anthropicUrl" class="input-wide" placeholder="https://api.scnet.cn/api/llm/anthropic">
          </div>
          <div class="setting-item">
            <label>API Key:</label>
            <div class="password-wrapper">
              <input :type="showApiKey ? 'text' : 'password'" v-model="currentCustom.apiKey" placeholder="sk-..." class="input-wide">
              <button class="toggle-pwd-btn" @click="showApiKey = !showApiKey">{{ showApiKey ? '隐藏' : '显示' }}</button>
            </div>
          </div>
        </div>
      </template>

      <!-- DeepSeek 固定信息 -->
      <template v-if="aiConfig.model === 'deepseek-v4-flash' || aiConfig.model === 'deepseek-v4-pro'">
        <div class="setting-item">
          <label>API URL:</label>
          <span class="fixed-url">https://api.deepseek.com/v1</span>
        </div>
        <div class="setting-item">
          <label for="ai-deepseek-api-key">API Key:</label>
          <div class="password-wrapper">
            <input :type="showApiKey ? 'text' : 'password'" id="ai-deepseek-api-key" v-model="aiConfig.deepseekApiKey" placeholder="sk-..." class="input-wide">
            <button class="toggle-pwd-btn" @click="showApiKey = !showApiKey">{{ showApiKey ? '隐藏' : '显示' }}</button>
          </div>
        </div>
      </template>

      <div class="setting-item">
        <label for="ai-temperature">温度:</label>
        <div class="slider-wrapper">
          <input type="range" id="ai-temperature" v-model.number="aiConfig.temperature" min="0" max="2" step="0.05">
          <span class="slider-value">{{ aiConfig.temperature }}</span>
        </div>
      </div>

      <div class="setting-item">
        <label for="ai-token">Token:</label>
        <input type="number" id="ai-token" v-model.number="aiConfig.maxTokens" min="256" max="131072" step="1">
      </div>

      <div class="setting-item">
        <label for="ai-timeout">超时(s):</label>
        <input type="number" id="ai-timeout" v-model.number="aiConfig.timeout" min="10" max="300" step="5">
      </div>

      <div class="setting-item">
        <label for="ai-reasoning">推理:</label>
        <input type="checkbox" id="ai-reasoning" v-model="aiConfig.reasoning">
      </div>

      <div class="add-model-row">
        <button @click="addCustomModel" class="add-btn">+ 添加自定义模型</button>
      </div>

      <div class="setting-actions">
        <button @click="testAiConnection" class="test-btn" :disabled="testing">{{ testing ? '测试中...' : '测试' }}</button>
        <button @click="goBack" class="back-btn">返回</button>
      </div>

      <div v-if="testResult" :class="['test-result', testResult.ok ? 'test-pass' : 'test-fail']">
        {{ testResult.msg }}
      </div>
    </div>

    <!-- 提示词 -->
    <div v-show="activeTab === 'prompt'" class="settings-form">
      <div class="prompt-list">
        <div v-for="p in prompts" :key="p.key" class="prompt-card" :class="{ 'prompt-editing': editingPromptKey === p.key }">
          <div class="prompt-header" @click="toggleEditPrompt(p.key)">
            <span class="prompt-name">{{ p.name }}</span>
            <span v-if="p.isDefault" class="default-badge">⭐ 默认</span>
            <span class="prompt-summary">{{ p.content.slice(0, 40) }}{{ p.content.length > 40 ? '...' : '' }}</span>
          </div>
          <div v-if="editingPromptKey === p.key" class="prompt-editor">
            <div class="setting-item">
              <label>名称:</label>
              <input type="text" v-model="p.name" class="input-wide" placeholder="提示词名称">
            </div>
            <div class="setting-item prompt-textarea-item">
              <label>内容:</label>
              <textarea v-model="p.content" class="prompt-textarea" rows="6" placeholder="请输入提示词..."></textarea>
            </div>
            <div class="prompt-actions">
              <button v-if="!p.isDefault" class="default-btn" @click="setDefaultPrompt(p.key)">设为默认</button>
              <button class="remove-btn" @click="removePrompt(p.key)">删除</button>
            </div>
          </div>
        </div>
      </div>

      <div class="add-model-row">
        <button @click="addPrompt" class="add-btn">+ 添加提示词</button>
      </div>

      <div class="setting-actions">
        <button @click="goBack" class="back-btn">返回</button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { reactive, ref, computed, onMounted, watch } from 'vue';
import { useRouter } from 'vue-router';

const router = useRouter();
const activeTab = ref('paiPan');
const showApiKey = ref(false);
const testing = ref(false);
const testResult = ref<{ ok: boolean; msg: string } | null>(null);

interface Settings {
  useSolarTime: boolean;
  longitude: number;
  showTianDiHu: boolean;
  useKePan: boolean;
  kePanInterval: string;
  showChangshengStatus: boolean;
  oneScreenMode: boolean;
  showTimeFlow: boolean;
}

interface CustomModelEntry {
  key: string;
  label: string;
  modelId: string;
  apiUrl: string;
  anthropicUrl: string;
  apiKey: string;
}

interface AiConfig {
  model: string;
  defaultModel: string;
  deepseekApiKey: string;
  customModels: CustomModelEntry[];
  temperature: number;
  maxTokens: number;
  timeout: number;
  reasoning: boolean;
}

interface PromptEntry {
  key: string;
  name: string;
  content: string;
  isDefault: boolean;
}

const settings = reactive<Settings>({
  useSolarTime: false,
  longitude: 123.4,
  showTianDiHu: false,
  useKePan: true,
  kePanInterval: '6',
  showChangshengStatus: false,
  oneScreenMode: false,
  showTimeFlow: true
});

const aiConfig = reactive<AiConfig>({
  model: 'deepseek-v4-flash',
  defaultModel: 'deepseek-v4-flash',
  deepseekApiKey: '',
  customModels: [
    {
      key: 'custom_1',
      label: 'scnet',
      modelId: 'MiniMax-M2.5',
      apiUrl: 'https://api.scnet.cn/api/llm/v1',
      anthropicUrl: 'https://api.scnet.cn/api/llm/anthropic',
      apiKey: ''
    }
  ],
  temperature: 0.7,
  maxTokens: 4096,
  timeout: 60,
  reasoning: false,
});

let customKeyCounter = 2

// 提示词
const prompts = reactive<PromptEntry[]>([
  { key: 'prompt_1', name: '奇门分析', content: '你是一个奇门遁甲专家，请根据以下排盘信息进行分析...', isDefault: true }
])
const editingPromptKey = ref<string | null>(null)
let promptKeyCounter = 2

function toggleEditPrompt(key: string) {
  editingPromptKey.value = editingPromptKey.value === key ? null : key
}

function addPrompt() {
  const key = `prompt_${promptKeyCounter++}`
  prompts.push({ key, name: '新提示词', content: '', isDefault: false })
  editingPromptKey.value = key
}

function removePrompt(key: string) {
  const idx = prompts.findIndex(p => p.key === key)
  if (idx === -1) return
  if (prompts[idx]?.isDefault && prompts.length > 1) {
    const next = prompts.find((p, i) => i !== idx)
    if (next) next.isDefault = true
  }
  prompts.splice(idx, 1)
  if (editingPromptKey.value === key) editingPromptKey.value = null
}

function setDefaultPrompt(key: string) {
  prompts.forEach(p => { p.isDefault = false })
  const p = prompts.find(pp => pp.key === key)
  if (p) p.isDefault = true
}

const savePrompts = () => {
  try { localStorage.setItem('qimenPrompts', JSON.stringify([...prompts])) }
  catch (e) { console.error('保存提示词失败:', e) }
}

const loadPrompts = () => {
  try {
    const saved = localStorage.getItem('qimenPrompts')
    if (saved) {
      const parsed = JSON.parse(saved) as PromptEntry[]
      prompts.splice(0, prompts.length, ...parsed)
      promptKeyCounter = prompts.reduce((max, p) => {
        const n = parseInt(p.key.replace('prompt_', ''))
        return isNaN(n) ? max : Math.max(max, n + 1)
      }, promptKeyCounter)
    }
  } catch (e) { console.error('加载提示词失败:', e) }
}

watch(prompts, () => { savePrompts() }, { deep: true })

// 当前选中的自定义条目
const currentCustom = computed(() => {
  if (aiConfig.model.startsWith('custom_')) {
    return aiConfig.customModels.find(m => m.key === aiConfig.model) || null
  }
  return null
})

function onModelChange() {
  // 切换模型时清除测试结果
  testResult.value = null
}

function addCustomModel() {
  const key = `custom_${customKeyCounter++}`
  aiConfig.customModels.push({
    key,
    label: '新模型',
    modelId: '',
    apiUrl: '',
    anthropicUrl: '',
    apiKey: ''
  })
  aiConfig.model = key
}

function removeCustomModel(key: string) {
  const idx = aiConfig.customModels.findIndex(m => m.key === key)
  if (idx === -1) return
  aiConfig.customModels.splice(idx, 1)
  if (aiConfig.customModels.length === 0) {
    aiConfig.model = 'deepseek-v4-flash'
  } else {
    aiConfig.model = aiConfig.customModels[Math.min(idx, aiConfig.customModels.length - 1)]!.key
  }
}

const loadSettings = () => {
  try {
    const saved = localStorage.getItem('qimenSettings');
    if (saved) {
      const parsed = JSON.parse(saved);
      settings.useSolarTime = parsed.useSolarTime || false;
      settings.longitude = parsed.longitude || 123.4;
      settings.showTianDiHu = parsed.showTianDiHu || false;
      settings.useKePan = parsed.useKePan !== undefined ? parsed.useKePan : true;
      settings.kePanInterval = parsed.kePanInterval || '6';
      settings.showChangshengStatus = parsed.showChangshengStatus || false;
      settings.oneScreenMode = parsed.oneScreenMode || false;
      settings.showTimeFlow = parsed.showTimeFlow !== undefined ? parsed.showTimeFlow : true;
    }
  } catch (error) {
    console.error('加载设置失败:', error);
  }
};

const loadAiConfig = () => {
  try {
    const saved = localStorage.getItem('qimenAiConfig');
    if (saved) {
      const parsed = JSON.parse(saved);
      aiConfig.model = parsed.model || 'deepseek-v4-flash';
      aiConfig.deepseekApiKey = parsed.deepseekApiKey || '';
      aiConfig.customModels = Array.isArray(parsed.customModels) ? parsed.customModels : [
        { key: 'custom_1', label: 'scnet', modelId: 'MiniMax-M2.5', apiUrl: 'https://api.scnet.cn/api/llm/v1', anthropicUrl: 'https://api.scnet.cn/api/llm/anthropic', apiKey: '' }
      ];
      aiConfig.temperature = parsed.temperature ?? 0.7;
      aiConfig.maxTokens = parsed.maxTokens || 4096;
      aiConfig.timeout = parsed.timeout || 60;
      aiConfig.reasoning = parsed.reasoning || false;
      aiConfig.defaultModel = parsed.defaultModel || parsed.model || 'deepseek-v4-flash';
      customKeyCounter = aiConfig.customModels.reduce((max, m) => {
        const n = parseInt(m.key.replace('custom_', ''))
        return isNaN(n) ? max : Math.max(max, n + 1)
      }, customKeyCounter)
    }
  } catch (error) {
    console.error('加载 AI 配置失败:', error);
  }
};

const saveAiConfig = () => {
  try {
    localStorage.setItem('qimenAiConfig', JSON.stringify(aiConfig));
  } catch (error) {
    console.error('保存 AI 配置失败:', error);
  }
};

const saveSettings = () => {
  try {
    localStorage.setItem('qimenSettings', JSON.stringify(settings));
  } catch (error) {
    console.error('保存设置失败:', error);
  }
};

watch(settings, () => { saveSettings(); }, { deep: true });
watch(aiConfig, () => { saveAiConfig(); }, { deep: true });

const resetToDefaults = () => {
  settings.useSolarTime = false;
  settings.longitude = 123.4;
  settings.showTianDiHu = false;
  settings.useKePan = true;
  settings.kePanInterval = '6';
  settings.showChangshengStatus = false;
  settings.oneScreenMode = false;
  settings.showTimeFlow = true;
};

const getActiveApiKey = () => {
  if (aiConfig.model.startsWith('custom_')) {
    const m = aiConfig.customModels.find(c => c.key === aiConfig.model)
    return m ? m.apiKey : ''
  }
  return aiConfig.deepseekApiKey
}

const getActiveModelId = () => {
  if (aiConfig.model.startsWith('custom_')) {
    const m = aiConfig.customModels.find(c => c.key === aiConfig.model)
    return m ? m.modelId : ''
  }
  return aiConfig.model === 'deepseek-v4-flash' ? 'DeepSeek-V4-Flash' : 'DeepSeek-V4-Pro'
}

const getApiUrl = () => {
  if (aiConfig.model.startsWith('custom_')) {
    const m = aiConfig.customModels.find(c => c.key === aiConfig.model)
    return m ? (m.apiUrl || 'https://api.scnet.cn/api/llm/v1').replace(/\/+$/, '') : 'https://api.scnet.cn/api/llm/v1'
  }
  return 'https://api.deepseek.com/v1'
}

const testAiConnection = async () => {
  const apiKey = getActiveApiKey()
  if (!apiKey) {
    testResult.value = { ok: false, msg: '请先填写 API Key' };
    return;
  }
  testing.value = true;
  testResult.value = null;
  try {
    const baseUrl = getApiUrl()
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), (aiConfig.timeout || 60) * 1000);
    const res = await fetch(`${baseUrl}/models`, {
      signal: controller.signal,
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json'
      }
    });
    clearTimeout(timeoutId);
    if (res.ok) {
      testResult.value = { ok: true, msg: '连接成功' };
    } else {
      const body = await res.text().catch(() => '')
      testResult.value = { ok: false, msg: `连接失败: ${res.status} ${body.slice(0, 100)}` };
    }
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : '未知错误';
    testResult.value = { ok: false, msg: `连接失败: ${msg}` };
  } finally {
    testing.value = false;
  }
};

const goBack = () => {
  router.push('/');
};

onMounted(() => {
  loadSettings();
  loadAiConfig();
  loadPrompts();
});
</script>

<style scoped>
.settings-container {
  max-width: 600px;
  margin: 0 auto;
  padding: 20px;
  background-color: #f5f5f5;
  min-height: 100vh;
}

h2 {
  text-align: center;
  color: #333;
  margin-bottom: 20px;
}

.tab-bar {
  display: flex;
  gap: 0;
  margin-bottom: 0;
  border-bottom: 2px solid #ddd;
}

.tab-btn {
  flex: 1;
  padding: 10px 0;
  border: none;
  background: #e0e0e0;
  cursor: pointer;
  font-size: 14px;
  color: #666;
  transition: all 0.2s;
  border-radius: 6px 6px 0 0;
}

.tab-btn.active {
  background: #fff;
  color: #333;
  font-weight: 600;
  border-bottom: 2px solid #a19851;
  margin-bottom: -2px;
}

.settings-form {
  background-color: white;
  padding: 20px;
  border-radius: 0 0 8px 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.setting-item {
  margin-bottom: 20px;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.setting-item label {
  font-size: 16px;
  color: #555;
  flex: 1;
}

.setting-item input[type="checkbox"] {
  transform: scale(1.2);
}

.setting-item input[type="number"],
.setting-item input[type="text"],
.setting-item input[type="password"] {
  width: 220px;
  padding: 6px 8px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 13px;
}

.setting-item .input-wide {
  width: 320px;
}

.setting-item select {
  padding: 5px 10px;
  border: 1px solid #ddd;
  border-radius: 4px;
  background-color: white;
  font-size: 13px;
}

.model-select-wrap {
  display: flex;
  align-items: center;
  gap: 8px;
}

.default-badge {
  font-size: 12px;
  color: #f39c12;
  white-space: nowrap;
}

.set-default-btn {
  padding: 4px 12px;
  font-size: 12px;
  border: 1px solid #1890ff;
  border-radius: 4px;
  background: #fff;
  color: #1890ff;
  cursor: pointer;
}
.set-default-btn:hover {
  background: #e6f7ff;
}

.fixed-url {
  font-size: 13px;
  color: #888;
  background: #f5f5f5;
  padding: 6px 10px;
  border-radius: 4px;
  font-family: monospace;
  min-width: 320px;
  text-align: left;
  box-sizing: border-box;
}

/* 提示词 */
.prompt-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-bottom: 16px;
}

.prompt-card {
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  overflow: hidden;
}

.prompt-card.prompt-editing {
  border-color: #a19851;
}

.prompt-header {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 14px;
  cursor: pointer;
  transition: background 0.15s;
}

.prompt-header:hover {
  background: #f8f8f8;
}

.prompt-name {
  font-weight: 600;
  font-size: 14px;
  color: #333;
  min-width: 80px;
}

.prompt-summary {
  font-size: 12px;
  color: #999;
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.prompt-editor {
  border-top: 1px solid #e0e0e0;
  padding: 14px;
  background: #fafafa;
}

.prompt-textarea-item {
  align-items: flex-start;
}

.prompt-textarea {
  width: 100%;
  padding: 8px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 13px;
  font-family: inherit;
  resize: vertical;
  box-sizing: border-box;
  line-height: 1.5;
}

.prompt-actions {
  display: flex;
  gap: 8px;
  justify-content: flex-end;
  margin-top: 10px;
}

.default-btn {
  padding: 6px 14px;
  border: 1px solid #a19851;
  border-radius: 4px;
  background: #fff;
  color: #a19851;
  cursor: pointer;
  font-size: 12px;
}

.default-btn:hover {
  background: #faf5e8;
}

.password-wrapper {
  display: flex;
  gap: 4px;
  align-items: center;
}

.password-wrapper input {
  flex: 1;
}

.toggle-pwd-btn {
  padding: 6px 10px;
  border: 1px solid #ccc;
  border-radius: 4px;
  background: #f5f5f5;
  cursor: pointer;
  font-size: 12px;
  white-space: nowrap;
}

.toggle-pwd-btn:hover {
  background: #e8e8e8;
}

.slider-wrapper {
  display: flex;
  align-items: center;
  gap: 8px;
}

.slider-wrapper input[type="range"] {
  width: 100px;
}

.slider-value {
  min-width: 32px;
  text-align: center;
  font-size: 14px;
  color: #333;
}

.custom-section {
  border: 1px solid #ddd8c8;
  border-radius: 8px;
  padding: 16px;
  margin-bottom: 20px;
  background: #faf8f0;
}

.custom-section-title {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 14px;
  font-weight: 600;
  font-size: 14px;
  color: #a19851;
}

.remove-btn {
  padding: 4px 12px;
  border: 1px solid #e57373;
  border-radius: 4px;
  background: #fff;
  color: #e53935;
  cursor: pointer;
  font-size: 12px;
}

.remove-btn:hover {
  background: #ffebee;
}

.add-model-row {
  margin-bottom: 20px;
  display: flex;
  justify-content: center;
}

.add-btn {
  padding: 8px 24px;
  border: 2px dashed #aaa;
  border-radius: 6px;
  background: #fafafa;
  color: #666;
  cursor: pointer;
  font-size: 13px;
  transition: all 0.2s;
}

.add-btn:hover {
  border-color: #a19851;
  color: #a19851;
  background: #faf5e8;
}

.setting-actions {
  margin-top: 30px;
  display: flex;
  justify-content: space-between;
  gap: 10px;
}

.setting-actions button {
  padding: 8px 16px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
  transition: background-color 0.3s;
}

.reset-btn {
  background-color: #a19851;
  color: white;
  flex: 1;
}

.reset-btn:hover {
  background-color: #8a7f46;
}

.test-btn {
  background-color: #a19851;
  color: white;
  flex: 1;
}

.test-btn:hover:not(:disabled) {
  background-color: #8a7f46;
}

.test-btn:disabled {
  background-color: #d4c9a0;
  cursor: not-allowed;
}

.back-btn {
  background-color: #a19851;
  color: white;
  flex: 1;
}

.back-btn:hover {
  background-color: #8a7f46;
}

.test-result {
  margin-top: 16px;
  padding: 10px 14px;
  border-radius: 6px;
  font-size: 13px;
  text-align: center;
}

.test-pass {
  background-color: #f0f5e8;
  color: #7a8a51;
  border: 1px solid #c4d4a7;
}

.test-fail {
  background-color: #fce4ec;
  color: #c62828;
  border: 1px solid #ef9a9a;
}

@media (max-width: 480px) {
  .setting-actions {
    flex-direction: column;
  }

  .setting-actions button {
    width: 100%;
    margin-bottom: 10px;
  }
}
</style>
