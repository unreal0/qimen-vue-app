<template>
  <div class="scoring-help" v-if="visible" @click.self="$emit('close')">
    <div class="help-content">
      <div class="help-header">
        <h3>评分规则说明</h3>
        <button class="close-btn" @click="$emit('close')">&times;</button>
      </div>
      <div class="help-body">
        <div v-for="(rule, idx) in rules" :key="idx" class="rule-section">
          <h4>{{ rule.dimension }}（权重{{ (rule.weight * 100).toFixed(0) }}%）</h4>
          <table class="rule-table">
            <thead>
              <tr><th>条件</th><th>分值</th><th>说明</th></tr>
            </thead>
            <tbody>
              <tr v-for="(item, i) in rule.rules" :key="i">
                <td>{{ item.condition }}</td>
                <td>{{ item.score }}</td>
                <td>{{ item.explanation }}</td>
              </tr>
            </tbody>
          </table>
        </div>
        <div class="rule-section">
          <h4>格局×门联动修正</h4>
          <table class="rule-table">
            <thead><tr><th>组合</th><th>系数</th><th>含义</th></tr></thead>
            <tbody>
              <tr><td>吉格+吉门</td><td>×1.3</td><td>吉上加吉</td></tr>
              <tr><td>凶格+凶门</td><td>×1.3</td><td>凶上加凶</td></tr>
              <tr><td>吉格+凶门</td><td>×0.7</td><td>吉被压制</td></tr>
              <tr><td>凶格+吉门</td><td>×0.7</td><td>凶被缓解</td></tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { SCORING_HELP_RULES } from '../utils/scoringSystem'

defineProps<{
  visible: boolean
}>()

defineEmits<{
  'close': []
}>()

const rules = SCORING_HELP_RULES
</script>

<style scoped>
.scoring-help {
  position: fixed; top: 0; left: 0; right: 0; bottom: 0;
  background: rgba(0,0,0,0.5); z-index: 1000;
  display: flex; align-items: center; justify-content: center;
}
.help-content {
  background: #fff; border-radius: 12px; max-width: 600px;
  width: 90%; max-height: 80vh; overflow-y: auto; padding: 20px;
}
.help-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; }
.help-header h3 { margin: 0; font-size: 18px; }
.close-btn {
  background: none; border: none; font-size: 24px; cursor: pointer;
  color: #999; padding: 0 4px;
}
.close-btn:hover { color: #333; }
.help-body { }
.rule-section { margin-bottom: 16px; }
.rule-section h4 { font-size: 14px; color: #333; margin: 0 0 8px 0; }
.rule-table {
  width: 100%; border-collapse: collapse; font-size: 12px;
}
.rule-table th, .rule-table td {
  border: 1px solid #e8e8e8; padding: 4px 8px; text-align: left;
}
.rule-table th { background: #fafafa; font-weight: 500; }
</style>
