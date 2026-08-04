<template>
  <div class="score-panel" v-if="dualResult">
    <!-- 场景快捷切换 -->
    <div class="sp-scenario-bar">
      <span class="sp-mode-btn" :class="{ active: measureMode === 'self' }" @click="$emit('update:measureMode', 'self')" title="测自己">己</span>
      <span class="sp-mode-btn" :class="{ active: measureMode === 'remote' }" @click="$emit('update:measureMode', 'remote')" title="遥测">他</span>
      <span class="sp-sc-sep"></span>
      <span
        v-for="s in allScenarios" :key="s.id"
        class="sp-sc-chip"
        :class="{ selected: selectedScenarioId === s.id }"
        @click="$emit('update:scenario', s.id)"
      >{{ s.icon }}{{ s.label }}</span>
    </div>

    <div class="sp-tabs">
      <button v-for="t in tabs" :key="t.key" :class="{ active: activeTab === t.key }" @click="activeTab = t.key">{{ t.label }}</button>
      <button class="help-btn" @click="$emit('showHelp')" title="评分规则说明">?</button>
    </div>

    <div v-if="activeTab === 'score'" class="sp-section">
      <div class="sp-score-row">
        <div class="sp-score-block" v-if="holoPalace">
          <div class="sp-label">全息</div>
          <div class="sp-number" :class="levelClass(holoPalace.total)">{{ holoPalace.total }}</div>
          <div class="sp-level">{{ scoreCN(holoPalace.total) }}</div>
        </div>
        <div class="sp-score-block" v-if="wangPalace">
          <div class="sp-label">王派</div>
          <div class="sp-number" :class="levelClass(wangPalace.total)">{{ wangPalace.total }}</div>
          <div class="sp-level">{{ scoreCN(wangPalace.total) }}</div>
        </div>
      </div>
      <div v-if="holoPalace" class="sp-dims">
        <div v-for="(dim, i) in holoPalace.dimensions" :key="i" class="sp-dim">
          <span class="dim-name">{{ dim.dimension }}</span>
          <div class="dim-bar-bg"><div class="dim-bar" :style="{ width: dim.rawScore + '%', background: barColor(dim.rawScore) }"></div></div>
          <span class="dim-val">{{ dim.rawScore }}</span>
          <span class="dim-detail">{{ dim.details }}</span>
        </div>
      </div>
    </div>

    <div v-if="activeTab === 'decision15'" class="sp-section">
      <pre class="sp-text">{{ dualResult.holographic.decision15s }}</pre>
    </div>

    <div v-if="activeTab === 'holographic'" class="sp-section">
      <div class="sp-subtitle">四象</div>
      <div class="sp-four-xiang">
        <div class="fx-item"><span class="fx-num">一</span><span>{{ dualResult.holographic.fourXiang.xiang1 }}</span></div>
        <div class="fx-item"><span class="fx-num">二</span><span>{{ dualResult.holographic.fourXiang.xiang2 }}</span></div>
        <div class="fx-item"><span class="fx-num">三</span><span>{{ dualResult.holographic.fourXiang.xiang3 }}</span></div>
        <div class="fx-item"><span class="fx-num">四</span><span>{{ dualResult.holographic.fourXiang.xiang4 }}</span></div>
      </div>
      <div class="sp-subtitle">全息分析报告</div>
      <pre class="sp-text sp-scroll">{{ dualResult.holographic.text }}</pre>
    </div>

    <div v-if="activeTab === 'wangFenglin'" class="sp-section">
      <div class="sp-subtitle">用神三纲</div>
      <div class="sp-gang-grid">
        <div class="gang-item"><span class="gang-label">天时纲</span><span class="gang-score" :class="levelClass(dualResult.wangFenglin.threeGang.tianShi.rawScore)">{{ dualResult.wangFenglin.threeGang.tianShi.rawScore }}</span><span class="gang-detail">{{ dualResult.wangFenglin.threeGang.tianShi.details }}</span></div>
        <div class="gang-item"><span class="gang-label">地利纲</span><span class="gang-score" :class="levelClass(dualResult.wangFenglin.threeGang.diLi.rawScore)">{{ dualResult.wangFenglin.threeGang.diLi.rawScore }}</span><span class="gang-detail">{{ dualResult.wangFenglin.threeGang.diLi.details }}</span></div>
        <div class="gang-item"><span class="gang-label">人和纲</span><span class="gang-score" :class="levelClass(dualResult.wangFenglin.threeGang.renHe.rawScore)">{{ dualResult.wangFenglin.threeGang.renHe.rawScore }}</span><span class="gang-detail">{{ dualResult.wangFenglin.threeGang.renHe.details }}</span></div>
      </div>
      <div class="sp-subtitle">纵横</div>
      <div class="sp-vert-hori">
        <div><b>纵向链</b> 值符→值使→时干：{{ dualResult.wangFenglin.verticalChain.zhiFu }}→{{ dualResult.wangFenglin.verticalChain.zhiShi }}→{{ dualResult.wangFenglin.verticalChain.shiGan }} <span :class="levelClass(dualResult.wangFenglin.verticalChain.chainScore.rawScore)">{{ dualResult.wangFenglin.verticalChain.chainScore.rawScore }}分</span> {{ dualResult.wangFenglin.verticalChain.chainScore.details }}</div>
        <div><b>横向网</b> 用神宫：{{ dualResult.wangFenglin.horizontalNet.yongShenPalace || '待定' }} <span :class="levelClass(dualResult.wangFenglin.horizontalNet.ventilationScore.rawScore)">{{ dualResult.wangFenglin.horizontalNet.ventilationScore.rawScore }}分</span> {{ dualResult.wangFenglin.horizontalNet.ventilationScore.details }}</div>
      </div>
      <div class="sp-subtitle">主客</div>
      <div class="sp-host-guest">
        <span :class="dualResult.wangFenglin.hostGuest.position === '主' ? 'hg-host' : 'hg-guest'">{{ dualResult.wangFenglin.hostGuest.position }}</span>
        <span>{{ dualResult.wangFenglin.hostGuest.reason }}</span>
      </div>
      <div class="sp-subtitle">速断三步</div>
      <pre class="sp-text">{{ dualResult.wangFenglin.quickThreeStep }}</pre>
      <div class="sp-subtitle">移星换斗</div>
      <pre class="sp-text">{{ dualResult.wangFenglin.yiXingHuanDou }}</pre>
      <div class="sp-subtitle">应期</div>
      <pre class="sp-text">{{ dualResult.wangFenglin.yingQi }}</pre>
    </div>

    <div v-if="activeTab === 'comparison'" class="sp-section">
      <div class="sp-subtitle">双体系对比</div>
      <div class="sp-comp-row">
        <span class="comp-label">全息总分</span>
        <span :class="levelClass(dualResult.holographic.overallScore.total)">{{ dualResult.holographic.overallScore.total }}</span>
        <span class="comp-label">王派总分</span>
        <span :class="levelClass(dualResult.wangFenglin.overallScore.total)">{{ dualResult.wangFenglin.overallScore.total }}</span>
        <span class="comp-diff">差{{ dualResult.comparison.overallDiff > 0 ? '+' : '' }}{{ dualResult.comparison.overallDiff }}</span>
      </div>
      <div v-if="dualResult.comparison.consensus.length" class="sp-comp-block">
        <div class="comp-title">共识</div>
        <div v-for="(c, i) in dualResult.comparison.consensus" :key="i" class="comp-item comp-good">{{ c }}</div>
      </div>
      <div v-if="dualResult.comparison.keyDisagreements.length" class="sp-comp-block">
        <div class="comp-title">分歧</div>
        <div v-for="(d, i) in dualResult.comparison.keyDisagreements" :key="i" class="comp-item comp-warn">{{ d }}</div>
      </div>
      <div v-if="dualResult.comparison.riskAlerts.length" class="sp-comp-block">
        <div class="comp-title">风险提示</div>
        <div v-for="(r, i) in dualResult.comparison.riskAlerts" :key="i" class="comp-item comp-danger">{{ r }}</div>
      </div>
      <div class="sp-comp-block">
        <div class="comp-title">综合建议</div>
        <div class="comp-item">{{ dualResult.comparison.recommendation }}</div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import type { DualAnalysisResult, AnalysisMethod, OverallScore, MeasureMode } from '../utils/analysisTypes'
import { SCENARIOS } from '../utils/scenarioConfig'
import { scoreToLevelCN } from '../utils/scoringSystem'

const props = defineProps<{
  dualResult: DualAnalysisResult | null
  palaceName: string | null
  method: AnalysisMethod
  selectedScenarioId: string
  measureMode: MeasureMode
}>()

const emit = defineEmits<{
  'showHelp': []
  'update:measureMode': [value: MeasureMode]
  'update:scenario': [id: string]
}>()

const activeTab = ref<string>('score')

const tabs = [
  { key: 'score', label: '评分' },
  { key: 'decision15', label: '15秒速断' },
  { key: 'holographic', label: '全息四象' },
  { key: 'wangFenglin', label: '王派三纲' },
  { key: 'comparison', label: '对比' },
]

const allScenarios = computed(() => SCENARIOS)

const holoPalace = computed<OverallScore | null>(() => {
  if (!props.dualResult || !props.palaceName) return props.dualResult?.holographic.overallScore ?? null
  return props.dualResult.palaceScores[props.palaceName]?.holographic ?? props.dualResult.holographic.overallScore
})

const wangPalace = computed<OverallScore | null>(() => {
  if (!props.dualResult || !props.palaceName) return props.dualResult?.wangFenglin.overallScore ?? null
  return props.dualResult.palaceScores[props.palaceName]?.wangFenglin ?? props.dualResult.wangFenglin.overallScore
})

function levelClass(score: number): string {
  if (score >= 90) return 'lc-excellent'
  if (score >= 75) return 'lc-good'
  if (score >= 60) return 'lc-fair'
  if (score >= 40) return 'lc-poor'
  return 'lc-critical'
}

function barColor(score: number): string {
  if (score >= 80) return '#52c41a'
  if (score >= 60) return '#1890ff'
  if (score >= 40) return '#faad14'
  return '#ff4d4f'
}

function scoreCN(score: number): string {
  return scoreToLevelCN(score)
}
</script>

<style scoped>
.score-panel {
  background: #fff;
  border: 1px solid #e8e8e8;
  border-radius: 8px;
  margin: 8px 0;
  font-size: 12px;
}
.sp-tabs {
  display: flex;
  gap: 2px;
  padding: 6px 6px 0;
  border-bottom: 1px solid #f0f0f0;
  align-items: center;
}
.sp-tabs button {
  padding: 4px 10px;
  border: none;
  border-radius: 4px 4px 0 0;
  background: transparent;
  cursor: pointer;
  font-size: 12px;
  color: #666;
  transition: all 0.15s;
}
.sp-tabs button.active {
  background: #1890ff;
  color: #fff;
}
.sp-tabs button:hover:not(.active) {
  background: #e6f7ff;
}
.help-btn {
  margin-left: auto !important;
  width: 22px;
  height: 22px;
  border-radius: 50% !important;
  border: 1px solid #d9d9d9 !important;
  background: #fafafa !important;
  font-size: 12px !important;
  color: #666 !important;
  padding: 0 !important;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  border-radius: 0 !important;
}
.help-btn:hover {
  border-color: #1890ff !important;
  color: #1890ff !important;
}
.sp-section {
  padding: 8px 10px;
}
.sp-score-row {
  display: flex;
  gap: 16px;
  margin-bottom: 8px;
}
.sp-score-block {
  display: flex;
  align-items: baseline;
  gap: 4px;
}
.sp-label {
  font-size: 11px;
  color: #999;
}
.sp-number {
  font-size: 24px;
  font-weight: 700;
}
.sp-level {
  font-size: 11px;
  color: #666;
}
.lc-excellent { color: #52c41a; }
.lc-good { color: #1890ff; }
.lc-fair { color: #faad14; }
.lc-poor { color: #ff7875; }
.lc-critical { color: #ff4d4f; }
.sp-dims {
  display: flex;
  flex-direction: column;
  gap: 3px;
}
.sp-dim {
  display: flex;
  align-items: center;
  gap: 4px;
}
.dim-name {
  width: 80px;
  color: #888;
  text-align: right;
  flex-shrink: 0;
  font-size: 11px;
}
.dim-bar-bg {
  flex: 1;
  height: 5px;
  background: #f0f0f0;
  border-radius: 2px;
  overflow: hidden;
}
.dim-bar {
  height: 100%;
  border-radius: 2px;
  transition: width 0.3s;
}
.dim-val {
  width: 24px;
  text-align: right;
  font-weight: 600;
  font-size: 11px;
}
.dim-detail {
  color: #999;
  font-size: 10px;
  flex-shrink: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.sp-text {
  font-size: 11px;
  line-height: 1.5;
  white-space: pre-wrap;
  word-break: break-all;
  margin: 0;
  color: #333;
  background: #fafafa;
  padding: 6px 8px;
  border-radius: 4px;
  max-height: 300px;
  overflow-y: auto;
}
.sp-scroll {
  max-height: 400px;
}
.sp-subtitle {
  font-size: 12px;
  font-weight: 600;
  color: #333;
  margin: 8px 0 4px;
  padding-left: 4px;
  border-left: 3px solid #1890ff;
}
.sp-four-xiang {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 4px;
  margin-bottom: 8px;
}
.fx-item {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 11px;
}
.fx-num {
  display: inline-flex;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: #1890ff;
  color: #fff;
  font-size: 10px;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}
.sp-gang-grid {
  display: flex;
  flex-direction: column;
  gap: 3px;
}
.gang-item {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 11px;
}
.gang-label {
  width: 48px;
  color: #888;
  text-align: right;
}
.gang-score {
  font-weight: 700;
  min-width: 28px;
}
.gang-detail {
  color: #999;
  font-size: 10px;
}
.sp-vert-hori {
  font-size: 11px;
  line-height: 1.8;
}
.sp-host-guest {
  font-size: 11px;
  display: flex;
  align-items: center;
  gap: 6px;
}
.hg-host {
  display: inline-block;
  padding: 1px 6px;
  background: #52c41a;
  color: #fff;
  border-radius: 3px;
  font-size: 11px;
}
.hg-guest {
  display: inline-block;
  padding: 1px 6px;
  background: #1890ff;
  color: #fff;
  border-radius: 3px;
  font-size: 11px;
}
.sp-comp-row {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  font-weight: 600;
  margin-bottom: 8px;
}
.comp-label {
  color: #888;
  font-weight: 400;
}
.comp-diff {
  color: #999;
  font-size: 11px;
}
.sp-comp-block {
  margin-bottom: 6px;
}
.comp-title {
  font-size: 11px;
  color: #888;
  margin-bottom: 2px;
}
.comp-item {
  font-size: 11px;
  line-height: 1.6;
  padding: 2px 0;
}
.comp-good { color: #52c41a; }
.comp-warn { color: #faad14; }
.comp-danger { color: #ff4d4f; }

/* 场景快捷切换栏 */
.sp-scenario-bar {
  display: flex;
  align-items: center;
  gap: 3px;
  padding: 3px 10px;
  background: #f8f9fb;
  border-bottom: 1px solid #eee;
  font-size: 12px;
  flex-wrap: wrap;
}
.sp-mode-btn {
  display: inline-block;
  padding: 1px 6px;
  border: 1px solid #ddd;
  border-radius: 3px;
  cursor: pointer;
  font-size: 11px;
  color: #999;
  line-height: 1.6;
  user-select: none;
  flex-shrink: 0;
}
.sp-mode-btn.active {
  background: #1890ff;
  color: #fff;
  border-color: #1890ff;
}
.sp-sc-sep {
  width: 1px;
  height: 14px;
  background: #ddd;
  flex-shrink: 0;
}
.sp-sc-chip {
  display: inline-block;
  padding: 1px 5px;
  border: 1px solid #e8e8e8;
  border-radius: 3px;
  cursor: pointer;
  font-size: 11px;
  color: #888;
  line-height: 1.5;
  white-space: nowrap;
  user-select: none;
  transition: all 0.1s;
}
.sp-sc-chip.selected {
  border-color: #1890ff;
  background: #e6f7ff;
  color: #1890ff;
  font-weight: 500;
}
.sp-sc-chip:hover:not(.selected) {
  border-color: #bbb;
  color: #555;
}
</style>
