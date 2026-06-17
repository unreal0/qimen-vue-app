<template>
  <div class="settings-container">
    <h2>设置</h2>

    <div class="tab-bar">
      <button :class="['tab-btn', { active: activeTab === 'paiPan' }]" @click="activeTab = 'paiPan'">排盘设置</button>
      <button :class="['tab-btn', { active: activeTab === 'ai' }]" @click="activeTab = 'ai'">AI 配置</button>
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
          <select id="ai-model" v-model="aiConfig.model">
            <option value="deepseek-v4-flash">DeepSeek V4 Flash</option>
            <option value="deepseek-v4-pro">DeepSeek V4 Pro</option>
            <option value="custom">自定义</option>
          </select>
          <span v-if="aiConfig.isDefault" class="default-badge">⭐ 默认</span>
        </div>
      </div>

      <div class="setting-item">
        <label for="ai-default">设为默认模型:</label>
        <input type="checkbox" id="ai-default" v-model="aiConfig.isDefault">
      </div>

      <div v-if="aiConfig.model === 'custom'" class="setting-item">
        <label for="ai-custom-label">自定义模型名:</label>
        <input type="text" id="ai-custom-label" v-model="aiConfig.customModelLabel" placeholder="scnet">
      </div>

      <div v-if="aiConfig.model === 'custom'" class="setting-item">
        <label for="ai-custom-model-id">模型 ID:</label>
        <input type="text" id="ai-custom-model-id" v-model="aiConfig.customModelId" placeholder="MiniMax-M2.5" class="input-wide">
      </div>

      <div v-if="aiConfig.model === 'custom'" class="setting-item">
        <label for="ai-custom-api-url">OpenAI URL:</label>
        <input type="text" id="ai-custom-api-url" v-model="aiConfig.customApiUrl" placeholder="https://api.scnet.cn/api/llm/v1" class="input-wide">
      </div>

      <div v-if="aiConfig.model === 'custom'" class="setting-item">
        <label for="ai-custom-anthropic-url">Anthropic URL:</label>
        <input type="text" id="ai-custom-anthropic-url" v-model="aiConfig.customAnthropicUrl" placeholder="https://api.scnet.cn/api/llm/anthropic" class="input-wide">
      </div>

      <div v-if="aiConfig.model === 'custom'" class="setting-item">
        <label for="ai-custom-api-key">API Key:</label>
        <div class="password-wrapper">
          <input :type="showApiKey ? 'text' : 'password'" id="ai-custom-api-key" v-model="aiConfig.customApiKey" placeholder="sk-..." class="input-wide">
          <button class="toggle-pwd-btn" @click="showApiKey = !showApiKey">{{ showApiKey ? '隐藏' : '显示' }}</button>
        </div>
      </div>
      <div v-else class="setting-item">
        <label>API URL:</label>
        <span class="fixed-url">https://api.deepseek.com/v1</span>
      </div>

      <div v-if="aiConfig.model !== 'custom'" class="setting-item">
        <label for="ai-deepseek-api-key">API Key:</label>
        <div class="password-wrapper">
          <input :type="showApiKey ? 'text' : 'password'" id="ai-deepseek-api-key" v-model="aiConfig.deepseekApiKey" placeholder="sk-..." class="input-wide">
          <button class="toggle-pwd-btn" @click="showApiKey = !showApiKey">{{ showApiKey ? '隐藏' : '显示' }}</button>
        </div>
      </div>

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

      <div class="setting-actions">
        <button @click="testAiConnection" class="test-btn" :disabled="testing">{{ testing ? '测试中...' : '测试' }}</button>
        <button @click="goBack" class="back-btn">返回</button>
      </div>

      <div v-if="testResult" :class="['test-result', testResult.ok ? 'test-pass' : 'test-fail']">
        {{ testResult.msg }}
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { reactive, ref, onMounted, watch } from 'vue';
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

interface AiConfig {
  model: string;
  modelId: number;
  deepseekApiUrl: string;
  deepseekApiKey: string;
  customApiUrl: string;
  customAnthropicUrl: string;
  customApiKey: string;
  customModelId: string;
  temperature: number;
  maxTokens: number;
  timeout: number;
  reasoning: boolean;
  customModelLabel: string;
  isDefault: boolean;
}

const settings = reactive<Settings>({
  useSolarTime: false,
  longitude: 120,
  showTianDiHu: false,
  useKePan: true,
  kePanInterval: '6',
  showChangshengStatus: false,
  oneScreenMode: false,
  showTimeFlow: true
});

const aiConfig = reactive<AiConfig>({
  model: 'deepseek-v4-flash',
  modelId: 1,
  deepseekApiUrl: 'https://api.deepseek.com/v1',
  deepseekApiKey: '',
  customApiUrl: 'https://api.scnet.cn/api/llm/v1',
  customAnthropicUrl: 'https://api.scnet.cn/api/llm/anthropic',
  customApiKey: '',
  customModelId: 'MiniMax-M2.5',
  temperature: 0.7,
  maxTokens: 4096,
  timeout: 60,
  reasoning: false,
  customModelLabel: 'scnet',
  isDefault: true
});

const loadSettings = () => {
  try {
    const saved = localStorage.getItem('qimenSettings');
    if (saved) {
      const parsed = JSON.parse(saved);
      settings.useSolarTime = parsed.useSolarTime || false;
      settings.longitude = parsed.longitude || 120;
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
      aiConfig.modelId = parsed.modelId || 1;
      aiConfig.deepseekApiUrl = parsed.deepseekApiUrl || 'https://api.deepseek.com/v1';
      aiConfig.deepseekApiKey = parsed.deepseekApiKey || '';
      aiConfig.customApiUrl = parsed.customApiUrl || 'https://api.scnet.cn/api/llm/v1';
      aiConfig.customAnthropicUrl = parsed.customAnthropicUrl || 'https://api.scnet.cn/api/llm/anthropic';
      aiConfig.customApiKey = parsed.customApiKey || '';
      aiConfig.customModelId = parsed.customModelId || 'MiniMax-M2.5';
      aiConfig.temperature = parsed.temperature ?? 0.7;
      aiConfig.maxTokens = parsed.maxTokens || 4096;
      aiConfig.timeout = parsed.timeout || 60;
      aiConfig.reasoning = parsed.reasoning || false;
      aiConfig.customModelLabel = parsed.customModelLabel || 'scnet';
      aiConfig.isDefault = parsed.isDefault !== undefined ? parsed.isDefault : true;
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
  settings.longitude = 120;
  settings.showTianDiHu = false;
  settings.useKePan = true;
  settings.kePanInterval = '6';
  settings.showChangshengStatus = false;
  settings.oneScreenMode = false;
  settings.showTimeFlow = true;
};

const getActiveApiKey = () => {
  return aiConfig.model === 'custom' ? aiConfig.customApiKey : aiConfig.deepseekApiKey
}

const getApiUrl = () => {
  if (aiConfig.model === 'custom') return (aiConfig.customApiUrl || 'https://api.scnet.cn/api/llm/v1').replace(/\/+$/, '')
  return aiConfig.deepseekApiUrl || 'https://api.deepseek.com/v1'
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
  border-bottom: 2px solid #2196F3;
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
  background-color: #f44336;
  color: white;
  flex: 1;
}

.reset-btn:hover {
  background-color: #d32f2f;
}

.test-btn {
  background-color: #4CAF50;
  color: white;
  flex: 1;
}

.test-btn:hover:not(:disabled) {
  background-color: #388E3C;
}

.test-btn:disabled {
  background-color: #a5d6a7;
  cursor: not-allowed;
}

.back-btn {
  background-color: #2196F3;
  color: white;
  flex: 1;
}

.back-btn:hover {
  background-color: #1976D2;
}

.test-result {
  margin-top: 16px;
  padding: 10px 14px;
  border-radius: 6px;
  font-size: 13px;
  text-align: center;
}

.test-pass {
  background-color: #e8f5e9;
  color: #2e7d32;
  border: 1px solid #a5d6a7;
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
