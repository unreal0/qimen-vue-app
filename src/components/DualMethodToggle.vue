<template>
  <div class="method-toggle">
    <button
      v-for="opt in options"
      :key="opt.value"
      :class="{ active: modelValue === opt.value }"
      @click="$emit('update:modelValue', opt.value)"
      :title="opt.desc"
    >{{ opt.label }}</button>
  </div>
</template>

<script setup lang="ts">
import type { AnalysisMethod } from '../utils/analysisTypes'

defineProps<{
  modelValue: AnalysisMethod
}>()

defineEmits<{
  'update:modelValue': [value: AnalysisMethod]
}>()

const options: { value: AnalysisMethod; label: string; desc: string }[] = [
  { value: 'holographic', label: '全息', desc: '全息四象分析法' },
  { value: 'wangFenglin', label: '王派', desc: '王凤麟用神三纲纵横法' },
  { value: 'comparison', label: '对比', desc: '双体系对比分析' },
]
</script>

<style scoped>
.method-toggle {
  display: inline-flex; gap: 2px; background: #f0f0f0;
  border-radius: 6px; padding: 2px; font-size: 12px;
}
.method-toggle button {
  padding: 3px 10px; border: none; border-radius: 4px;
  background: transparent; cursor: pointer; transition: all 0.2s;
  font-size: 12px; color: #666;
}
.method-toggle button.active {
  background: #1890ff; color: #fff;
}
.method-toggle button:hover:not(.active) {
  background: #e6e6e6;
}
</style>
