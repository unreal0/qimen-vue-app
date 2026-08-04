<template>
  <div class="scenario-selector">
    <div class="scenario-header" @click="expanded = !expanded">
      <div class="scenario-left">
        <span class="mode-btn" :class="{ active: modelValue === 'self' }" @click.stop="$emit('update:modelValue', 'self')">测自己</span>
        <span class="mode-btn" :class="{ active: modelValue === 'remote' }" @click.stop="$emit('update:modelValue', 'remote')">遥测</span>
        <span class="current-scenario">{{ currentLabel }}</span>
      </div>
      <span class="toggle-arrow" :class="{ expanded }">▼</span>
    </div>
    <div v-if="expanded" class="scenario-body">
      <div v-for="cat in categoriesWithScenarios" :key="cat.name" class="scenario-row">
        <span class="cat-label">{{ cat.name }}</span>
        <div class="cat-items">
          <label
            v-for="s in cat.scenarios"
            :key="s.id"
            class="scenario-chip"
            :class="{ selected: selectedId === s.id }"
          >
            <input
              type="radio"
              name="scenario"
              :value="s.id"
              :checked="selectedId === s.id"
              @change="$emit('select', s.id); expanded = false"
              class="sr-only"
            />
            <span class="chip-icon">{{ s.icon }}</span>
            <span class="chip-label">{{ s.label }}</span>
          </label>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { SCENARIOS, SCENARIO_CATEGORIES } from '../utils/scenarioConfig'
import type { MeasureMode } from '../utils/analysisTypes'

const props = defineProps<{
  modelValue: MeasureMode
  selectedId: string
}>()

defineEmits<{
  'update:modelValue': [value: MeasureMode]
  'select': [id: string]
}>()

const expanded = ref(false)

const categoriesWithScenarios = computed(() => {
  return SCENARIO_CATEGORIES.map(cat => ({
    name: cat,
    scenarios: SCENARIOS.filter(s => s.category === cat),
  })).filter(c => c.scenarios.length > 0)
})

const currentLabel = computed(() => {
  const s = SCENARIOS.find(s => s.id === props.selectedId)
  return s ? `${s.icon}${s.label}` : '选择场景'
})
</script>

<style scoped>
.scenario-selector {
  margin: 4px 0;
  font-size: 12px;
}
.scenario-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 4px 8px;
  background: #fafafa;
  border: 1px solid #e8e8e8;
  border-radius: 6px;
  cursor: pointer;
  user-select: none;
}
.scenario-left {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}
.mode-btn {
  display: inline-block;
  padding: 2px 8px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 11px;
  cursor: pointer;
  background: #fff;
  transition: all 0.15s;
}
.mode-btn.active {
  background: #1890ff;
  color: #fff;
  border-color: #1890ff;
}
.current-scenario {
  font-size: 12px;
  color: #333;
  font-weight: 500;
}
.toggle-arrow {
  font-size: 10px;
  color: #999;
  transition: transform 0.2s;
}
.toggle-arrow.expanded {
  transform: rotate(180deg);
}
.scenario-body {
  margin-top: 4px;
  padding: 6px 8px;
  border: 1px solid #e8e8e8;
  border-top: none;
  border-radius: 0 0 6px 6px;
  background: #fff;
}
.scenario-row {
  display: flex;
  align-items: flex-start;
  gap: 6px;
  margin-bottom: 4px;
}
.scenario-row:last-child {
  margin-bottom: 0;
}
.cat-label {
  font-size: 11px;
  color: #999;
  white-space: nowrap;
  min-width: 36px;
  padding-top: 3px;
}
.cat-items {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
}
.scenario-chip {
  display: inline-flex;
  align-items: center;
  gap: 2px;
  padding: 2px 8px;
  border: 1px solid #e8e8e8;
  border-radius: 12px;
  cursor: pointer;
  font-size: 11px;
  background: #fff;
  transition: all 0.15s;
}
.scenario-chip.selected {
  border-color: #1890ff;
  background: #e6f7ff;
  color: #1890ff;
}
.scenario-chip:hover {
  border-color: #40a9ff;
}
.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0,0,0,0);
  border: 0;
}
.chip-icon {
  font-size: 12px;
}
.chip-label {
  white-space: nowrap;
}
</style>
