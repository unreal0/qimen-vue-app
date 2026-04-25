<template>
  <div class="settings-container">
    <h2>设置</h2>
    
    <div class="settings-form">
      <!-- 真太阳时设置 -->
      <div class="setting-item">
        <label for="solar-time">真太阳时:</label>
        <input type="checkbox" id="solar-time" v-model="settings.useSolarTime">
      </div>
      
      <!-- 时差偏移设置 -->
      <div class="setting-item" v-if="settings.useSolarTime">
        <label for="time-offset">时差偏移(分钟):</label>
        <input 
          type="number" 
          id="time-offset" 
          v-model.number="settings.timeOffset" 
          min="-120" 
          max="120"
        >
      </div>
      
      <!-- 天门地户设置 -->
      <div class="setting-item">
        <label for="tian-di-hu">天门地户:</label>
        <input type="checkbox" id="tian-di-hu" v-model="settings.showTianDiHu">
      </div>
      
      <!-- 刻盘设置 -->
      <div class="setting-item">
        <label for="ke-pan">刻盘:</label>
        <input type="checkbox" id="ke-pan" v-model="settings.useKePan">
      </div>
      
      <!-- 刻盘间隔设置 -->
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
      
      <!-- 长生状态设置 -->
      <div class="setting-item">
        <label for="changsheng-status">长生状态:</label>
        <input type="checkbox" id="changsheng-status" v-model="settings.showChangshengStatus">
      </div>

      <!-- 一屏显示设置 -->
      <div class="setting-item">
        <label for="one-screen-mode">一屏显示:</label>
        <input type="checkbox" id="one-screen-mode" v-model="settings.oneScreenMode">
      </div>
      
      <!-- 操作按钮 -->
      <div class="setting-actions">
        <button @click="resetToDefaults" class="reset-btn">恢复默认</button>
        <button @click="goBack" class="back-btn">返回</button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { reactive, onMounted, watch } from 'vue';
import { useRouter } from 'vue-router';

const router = useRouter();

interface Settings {
  useSolarTime: boolean;
  timeOffset: number;
  showTianDiHu: boolean;
  useKePan: boolean;
  kePanInterval: string;
  showChangshengStatus: boolean;
  oneScreenMode: boolean;
}

const settings = reactive<Settings>({
  useSolarTime: false,
  timeOffset: 0,
  showTianDiHu: false,
  useKePan: true,
  kePanInterval: '6',
  showChangshengStatus: false,
  oneScreenMode: false
});

// 加载设置
const loadSettings = () => {
  try {
    const savedSettings = localStorage.getItem('qimenSettings');
    if (savedSettings) {
      const parsed = JSON.parse(savedSettings);
      settings.useSolarTime = parsed.useSolarTime || false;
      settings.timeOffset = parsed.timeOffset || 0;
      settings.showTianDiHu = parsed.showTianDiHu || false;
      settings.useKePan = parsed.useKePan !== undefined ? parsed.useKePan : true;
      settings.kePanInterval = parsed.kePanInterval || '6';
      settings.showChangshengStatus = parsed.showChangshengStatus || false;
      settings.oneScreenMode = parsed.oneScreenMode || false;
    }
  } catch (error) {
    console.error('加载设置失败:', error);
  }
};

// 保存设置
const saveSettings = () => {
  try {
    console.log('自动保存设置:', settings);
    localStorage.setItem('qimenSettings', JSON.stringify(settings));
  } catch (error) {
    console.error('保存设置失败:', error);
  }
};

// 监听settings的变化，自动保存
watch(settings, () => {
  saveSettings();
}, { deep: true });

// 恢复默认设置
const resetToDefaults = () => {
  settings.useSolarTime = false;
  settings.timeOffset = 0;
  settings.showTianDiHu = false;
  settings.useKePan = true;
  settings.kePanInterval = '6';
  settings.showChangshengStatus = false;
  settings.oneScreenMode = false;
};

// 返回
const goBack = () => {
  router.push('/');
};

// 组件挂载时加载设置
onMounted(() => {
  loadSettings();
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
  margin-bottom: 30px;
}

.settings-form {
  background-color: white;
  padding: 20px;
  border-radius: 8px;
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

.setting-item input[type="number"] {
  width: 80px;
  padding: 5px;
  border: 1px solid #ddd;
  border-radius: 4px;
}

.setting-item select {
  padding: 5px 10px;
  border: 1px solid #ddd;
  border-radius: 4px;
  background-color: white;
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

.back-btn {
  background-color: #2196F3;
  color: white;
  flex: 1;
}

.back-btn:hover {
  background-color: #1976D2;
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