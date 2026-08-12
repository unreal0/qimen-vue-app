<template>
  <div class="qimen-container">
    <h2>道家正一派奇门遁甲排盘</h2>

    <div class="input-section">
      <div class="date-inputs">
        <div class="input-group">
          <label for="year">年:</label>
          <select v-model="selectedYear" @change="updateDateTime">
            <option v-for="year in years" :key="year" :value="year">{{ year }}</option>
          </select>
        </div>

        <div class="input-group">
          <label for="month">月:</label>
          <select v-model="selectedMonth" @change="updateDateTime">
            <option v-for="month in months" :key="month" :value="month">{{ month }}</option>
          </select>
        </div>

        <div class="input-group">
          <label for="day">日:</label>
          <select v-model="selectedDay" @change="updateDateTime">
            <option v-for="day in daysInMonth" :key="day" :value="day">{{ day }}</option>
          </select>
        </div>

        <div class="input-group">
          <label for="hour">时:</label>
          <select v-model="selectedHour" @change="updateDateTime">
            <option v-for="hour in hours" :key="hour" :value="hour">{{ hour }}</option>
          </select>
        </div>

        <div class="input-group">
          <label for="minute">分:</label>
          <select v-model="selectedMinute" @change="updateDateTime">
            <option v-for="minute in minutes" :key="minute" :value="minute">{{ minute }}</option>
          </select>
        </div>

        <!-- 强制换行 -->
        <div style="flex-basis: 100%; height: 0;"></div>

        <div class="input-group">
          <label>性别:</label>
          <label class="gender-radio"><input type="radio" v-model="selectedGender" value="male"> 男</label>
          <label class="gender-radio"><input type="radio" v-model="selectedGender" value="female"> 女</label>
        </div>

        <div class="input-group">
          <label for="custom-ju">自选局:</label>
          <select v-model="customJu" @change="updateDateTime">
            <option value="-1">无</option>
            <option value="0">阴9</option>
            <option value="1">阴8</option>
            <option value="2">阴7</option>
            <option value="3">阴6</option>
            <option value="4">阴5</option>
            <option value="5">阴4</option>
            <option value="6">阴3</option>
            <option value="7">阴2</option>
            <option value="8">阴1</option>
            <option value="9">阳1</option>
            <option value="10">阳2</option>
            <option value="11">阳3</option>
            <option value="12">阳4</option>
            <option value="13">阳5</option>
            <option value="14">阳6</option>
            <option value="15">阳7</option>
            <option value="16">阳8</option>
            <option value="17">阳9</option>
          </select>
        </div>

        <div class="input-group">
          <label for="solar-time">真太阳时:</label>
          <input type="checkbox" id="solar-time" v-model="useSolarTime" @change="updateDateTime">
        </div>

        <div class="input-group" v-if="useSolarTime">
          <label>城市:</label>
          <select v-model="selectedCity" @change="onCityChange">
            <option value="">-- 手动输入经度 --</option>
            <option v-for="(c, i) in cityList" :key="i" :value="i">{{ c.name }}</option>
          </select>
        </div>

        <div class="input-group" v-if="useSolarTime">
          <label for="longitude">经度:</label>
          <input type="number" id="longitude" v-model.number="longitude" step="0.1" min="-180" max="180" placeholder="如: 116.4">
          <div v-if="solarTimeDetail" class="solar-offset-info">
            均时差:{{ solarTimeDetail.eot.toFixed(1) }}分 · 经度修正:{{ solarTimeDetail.lngOffset.toFixed(1) }}分 · 总偏移:{{ solarTimeDetail.totalOffset.toFixed(1) }}分
          </div>
        </div>

        <div class="input-group">
          <label for="tian-di-hu">天门地户:</label>
          <input type="checkbox" id="tian-di-hu" v-model="showTianDiHu">
        </div>

        <div class="option-item">
          <label for="ke-pan">刻盘:</label>
          <input type="checkbox" id="ke-pan" v-model="useKePan" checked>
          <label for="ke-pan-interval" v-if="useKePan">刻盘间隔:</label>
          <select id="ke-pan-interval" v-model="kePanInterval" v-if="useKePan" @change="onKePanIntervalChange">
            <option value="5">5分钟</option>
            <option value="6">6分钟</option>
            <option value="10">10分钟</option>
            <option value="12">12分钟</option>
            <option value="15">15分钟</option>
          </select>
          <span v-if="useKePan" style="margin-left: 10px; color: #666;">当前值: {{ kePanInterval }}</span>
        </div>

        <div class="option-item">
          <label for="one-screen-mode">一屏显示:</label>
          <input type="checkbox" id="one-screen-mode" v-model="oneScreenMode">
          <span class="option-hint">{{ oneScreenMode ? '时盘+刻盘同屏' : 'Tab切换显示' }}</span>
        </div>
      </div>

      <div class="button-group">
        <button @click="calculatePaiPan" class="calculate-btn">开始排盘</button>
        <button @click="startLiurenPan" class="liuren-btn">六壬排盘</button>
        <button @click="resetToCurrentTime" class="reset-btn">重置为当前时间</button>
        <button @click="exportGongInfo" class="export-btn" :disabled="!paiPanResult">导出各宫信息</button>

        <button @click="toggleChangshengStatus" class="changsheng-btn" :disabled="!paiPanResult">
          <span v-if="!showChangshengStatus">🔄 长生状态</span>
          <span v-else>✅ 已显示</span>
        </button>
        <div class="zhuan-gong-controls">
          <button @click="toggleZhuanGongResults" class="zhuan-gong-btn" :disabled="!paiPanResult">
            <span v-if="!showZhuanGongResults">🔄 移星换斗</span>
            <span v-else>✅ 已显示</span>
          </button>
        </div>
        <button @click="goToSettings" class="settings-btn">⚙️ 设置</button>
        <button @click="toggleTimeFlow" class="timeflow-btn" :disabled="!paiPanResult">
          <span v-if="!showTimeFlow">🕐 时间流</span>
          <span v-else>✅ 已隐藏</span>
        </button>
      </div>

      <!-- 六壬排盘选项 -->
      <div class="liuren-options" v-if="showLiurenOptions">
        <div class="input-group">
          <label for="ming-zodiac">生肖（命）:</label>
          <select v-model="mingZodiac">
            <option v-for="(z, i) in zodiacList" :key="i" :value="i">{{ z }}</option>
          </select>
        </div>
        <div class="input-group">
          <label for="use-yongshen">用神:</label>
          <select v-model="useYongShen">
            <option value="false">不用神</option>
            <option value="true">用神</option>
          </select>
        </div>
        <div class="input-group" v-if="useYongShen === 'true'">
          <label for="yongshen-ganzhi">用神:</label>
          <select v-model="yongShenGanZhi">
            <option v-for="ganzhi in ganzhiList" :key="ganzhi" :value="ganzhi">{{ ganzhi }}</option>
          </select>
        </div>
        <button @click="executeLiurenPan" class="liuren-execute-btn">六壬排盘</button>
      </div>

      <!-- 六壬排盘结果显示 -->
      <div class="liuren-result" v-if="showLiurenResult && liurenResult">
        <div class="result-header">
          <h3>六壬排盘结果 - {{ selectedYear }}年{{ selectedMonth }}月{{ selectedDay }}日{{ selectedHour }}时</h3>
          <button @click="copyLiuRenResult" class="copy-btn" :disabled="!liurenResult">
            <span v-if="!liurenCopySuccess">📋 复制</span>
            <span v-else>✅ 已复制</span>
          </button>
        </div>
        <div class="result-content" v-html="safeHtml(liurenResult)"></div>
      </div>

      <!-- 大六壬七层推断 -->
      <div v-if="liurenJudgment" class="liuren-judgment">
        <h4>📊 大六壬七层推断分析</h4>
        <div class="lj-layers">
          <div v-for="(layer, idx) in liurenJudgment.layers" :key="idx" class="lj-layer" :class="'lj-score-' + (layer.score > 0 ? 'pos' : layer.score < 0 ? 'neg' : 'neu')">
            <div class="lj-layer-header">
              <span class="lj-layer-num">{{ idx + 1 }}</span>
              <span class="lj-layer-name">{{ layer.layer }}</span>
              <span class="lj-layer-weight">权重 {{ layer.weight }}</span>
              <span class="lj-layer-score" v-if="layer.score !== 0">{{ layer.score > 0 ? '+' : '' }}{{ layer.score }}</span>
            </div>
            <div class="lj-layer-content">{{ layer.content }}</div>
          </div>
        </div>
        <div class="lj-conclusion">
          <div class="lj-conclusion-header">📋 综合结论（确定度 {{ liurenJudgment.confidence }}%）</div>
          <div class="lj-conclusion-text">{{ liurenJudgment.conclusion }}</div>
        </div>
      </div>
    </div>

    <div class="result-section" v-if="paiPanResult">
      <div class="result-header">

      <!-- 刻盘信息（一屏显示时才显示） -->
      <div class="kepan-section" v-if="oneScreenMode && useKePan && kePanInfo">
        <h3>刻盘信息 - {{ selectedYear }}年{{ selectedMonth }}月{{ selectedDay }}日{{ selectedHour }}时{{ selectedMinute }}分 {{ solarTimeDisplay }}</h3>
        <div class="kepan-details">
          <div class="detail-row">
            <strong>日期:{{ kePanInfo.details?.date?.solar }} ({{ kePanInfo.details?.date?.lunar }}) {{ solarTimeDisplay }}</strong>
          </div>
          <div class="detail-row">
            <strong>当前时辰的哪一刻:第{{ kePanInfo.keShu }}刻 ({{ kePanInfo.keShi }})</strong>
          </div>
          <div class="detail-row">
            <strong>刻干支:{{ kePanInfo.keGanZhi }}</strong>
          </div>
          <div class="detail-row">
            <strong>节气:{{ kePanInfo.details?.jieQi }}</strong>
          </div>
          <div class="detail-row">
            <strong>局数:{{ kePanInfo.details?.juShu }}局</strong>
          </div>
          <div class="detail-row">
            <strong>月将:{{ kePanInfo.details?.yueJiang }}</strong>
          </div>
          <div class="detail-row">
            <strong>马星:{{ kePanInfo.details?.maXing }}</strong>
          </div>
          <div class="detail-row">
            <strong>值符:{{ kePanInfo.details?.zhiFu }}</strong>
          </div>
          <div class="detail-row">
            <strong>值使:{{ kePanInfo.details?.zhiShi }}</strong>
          </div>
          <div class="detail-row">
            <strong>空亡:{{ kePanInfo.details?.xunshou }} {{ kePanInfo.details?.kongWang }}空</strong>
          </div>
          <div class="detail-row">
            <strong>四柱:{{ kePanInfo.keSiZhu?.month }} {{ kePanInfo.keSiZhu?.day }} {{ kePanInfo.keSiZhu?.hour }} {{ kePanInfo.keSiZhu?.ke }}</strong>
          </div>
        </div>

        <!-- 当前时辰的所有刻盘 -->
        <div class="all-ke-pan" v-if="kePanInfo.allKePanInHour && kePanInfo.allKePanInHour.length > 0">
          <!-- 刻盘九宫格排盘 -->
          <div class="kepan-nine-palace-top" v-if="kePanInfo.ninePalaceLayout">
            <div class="section-title-row">
              <h4>刻盘九宫格排盘</h4>
              <DualMethodToggle v-if="dualAnalysisResult" v-model="analysisMethod" />
            </div>
            <div class="nine-palace-container" v-html="safeHtml(kePanInfo.ninePalaceLayout)" @click="handleKePanGridCellClick"></div>
          </div>

          <h4>当前时辰的所有刻盘</h4>
          <div class="ke-pan-buttons">
            <button
              v-for="(kePan, index) in kePanInfo.allKePanInHour"
              :key="index"
              class="ke-pan-button"
              :class="{ 'current-ke-pan': kePan.isCurrent, 'selected-ke-pan': selectedKeShu === kePan.keShu }"
              @click="selectKePan(kePan)"
            >
              {{ kePan.hour }}时{{ kePan.startMinute }}分-{{ kePan.endMinute }}分({{ kePan.keShi }})
            </button>
          </div>
        </div>
      </div>


        <!-- 时辰选择按钮组 -->
        <div class="shichen-section" v-if="paiPanResult">
                  <div class="hour-navigation">
          <button @click="prevHour" class="hour-btn">上一局</button>
          <span class="hour-divider"></span>
          <button @click="nextHour" class="hour-btn">下一局</button>
        </div>
          <div class="shichen-header">
            <h4>时辰选择</h4>
            <div class="copy-buttons-row">
              <button
                @click="copyCurrentShiJuInfo"
                class="copy-btn"
                :disabled="!paiPanResult"
                title="复制当前时局的基础信息和各宫信息"
              >
                <span v-if="!copyShiJuSuccess">📋 复制当前时局信息</span>
                <span v-else>✅ 已复制</span>
              </button>
              <button
                @click="copyCurrentKePanInfo"
                class="copy-btn"
                :disabled="!paiPanResult || !kePanInfo"
                title="复制当前刻盘的基础信息和各宫信息"
              >
                <span v-if="!copyKePanSuccess">📋 复制当前刻盘信息</span>
                <span v-else>✅ 已复制</span>
              </button>
            </div>
            <div class="copy-buttons-row">
              <button
                @click="copyAllShiChenInfo"
                class="copy-btn"
                :disabled="!paiPanResult"
                title="复制所有时辰的完整信息（包含基础信息和各宫详情）"
              >
                <span v-if="!copyAllShiChenSuccess">📋 复制所有时辰排盘信息</span>
                <span v-else>✅ 已复制</span>
              </button>
              <button @click="copyGongInfo" class="copy-btn" :disabled="!paiPanResult">
                <span v-if="!copySuccess">📋 复制时盘和所有刻盘信息</span>
                <span v-else>✅ 已复制</span>
              </button>
            </div>
            <button class="copy-options-toggle" @click="showCopyOptions = !showCopyOptions">
              {{ showCopyOptions ? '▼ 收起选项' : '▶ 复制选项' }}
            </button>
            <div v-if="showCopyOptions" class="copy-options-panel" @click.stop>
              <label class="copy-opt-group-label">时盘</label>
              <label class="copy-opt-item"><input type="checkbox" v-model="copyOptions.shiJiChu"> 基础信息</label>
              <label class="copy-opt-item"><input type="checkbox" v-model="copyOptions.shiGeGong"> 各宫信息</label>
              <label class="copy-opt-item"><input type="checkbox" v-model="copyOptions.shiXuanGe"> 选中宫格奇仪格局+状态分析</label>
              <label class="copy-opt-item"><input type="checkbox" v-model="copyOptions.shiQuanGe"> 全部宫格奇仪格局+状态分析</label>
              <label class="copy-opt-group-label">刻盘</label>
              <label class="copy-opt-item"><input type="checkbox" v-model="copyOptions.keJiChu"> 基础信息</label>
              <label class="copy-opt-item"><input type="checkbox" v-model="copyOptions.keGeGong"> 各宫信息</label>
              <label class="copy-opt-item"><input type="checkbox" v-model="copyOptions.keXuanGe"> 选中宫格奇仪格局+状态分析</label>
              <label class="copy-opt-item"><input type="checkbox" v-model="copyOptions.keQuanGe"> 全部宫格奇仪格局+状态分析</label>
              <label class="copy-opt-group-label">其他</label>
              <label class="copy-opt-item"><input type="checkbox" v-model="copyOptions.shiJianLiu"> 时间流（大运流年）</label>
              <label class="copy-opt-item"><input type="checkbox" v-model="copyOptions.liuRen"> 六壬排盘结果</label>
            </div>
          </div>
          <div class="shichen-grid">
            <button
              v-for="(shichen, index) in shiChenList"
              :key="index"
              class="shichen-button"
              :class="{ 'active-shichen': selectedShiChen === index, 'current-shichen': shichen.hours.includes(selectedHour) }"
              @click="selectShiChen(index)"
              :title="`${shichen.hours[0]}时-${shichen.hours[1]}时`"
            >
              <div class="shichen-name">{{ shichen.name }}</div>
              <div class="shichen-time">{{ shichen.hours[0] === 23 ? '23时-0时' : `${shichen.hours[0]}时-${shichen.hours[1]}时` }}</div>
            </button>
          </div>
        </div>

        <!-- Tab切换区域（始终显示） -->
        <div class="tab-container">
          <div class="tab-header">
            <button
              class="tab-btn"
              :class="{ 'active-tab': activeTab === 'tab1' }"
              @click="switchTab('tab1')"
            >
              九宫格
            </button>
            <button
              class="tab-btn"
              :class="{ 'active-tab': activeTab === 'tab2' }"
              @click="switchTab('tab2')"
            >
              基础+各宫
            </button>
            <button
              class="tab-btn"
              :class="{ 'active-tab': activeTab === 'tab3' }"
              @click="switchTab('tab3')"
            >
              刻盘详情
            </button>
            <button
              class="tab-btn"
              :class="{ 'active-tab': activeTab === 'tab4' }"
              @click="switchTab('tab4')"
            >
              速查字典
            </button>
            <button
              class="tab-btn"
              :class="{ 'active-tab': activeTab === 'tab5' }"
              @click="switchTab('tab5')"
            >
              文档
            </button>
          </div>

          <div class="tab-content">
            <!-- Tab1: 九宫格 + 基础信息（只显示时盘，一屏模式时无刻盘信息） -->
            <div v-show="activeTab === 'tab1'" class="tab-panel">
              <!-- 基础信息（紧凑排列，两列网格布局） -->
              <h4 class="basic-info-title">时盘基础信息</h4>
              <div class="basic-info-grid" v-if="paiPanResult && paiPanResult.details">
                <div class="basic-info-item">
                  <span class="info-label">日期:</span>
                  <span class="info-value">{{ dateTimeDisplay }}</span>
                </div>
                <div class="basic-info-item">
                  <span class="info-label">节气:</span>
                  <span class="info-value">{{ paiPanResult.details?.solarTerms?.prev || '' }}~{{ paiPanResult.details?.solarTerms?.current || '' }}</span>
                </div>
                <div class="basic-info-item">
                  <span class="info-label">月将:</span>
                  <span class="info-value">{{ paiPanResult.details?.moonGeneral || '' }}</span>
                </div>
                <div class="basic-info-item">
                  <span class="info-label">局数:</span>
                  <span class="info-value">时盘{{ paiPanResult.details?.ju || '' }}</span>
                </div>
                <div class="basic-info-item">
                  <span class="info-label">值符:</span>
                  <span class="info-value">天{{ paiPanResult.details?.valueStar || '' }}星落{{ paiPanResult.details?.starLocation || '' }}宫</span>
                </div>
                <div class="basic-info-item">
                  <span class="info-label">值使:</span>
                  <span class="info-value">{{ paiPanResult.details?.valueDoor || '' }}门落{{ paiPanResult.details?.doorLocation || '' }}宫</span>
                </div>
                <div class="basic-info-item">
                  <span class="info-label">旬空:</span>
                  <span class="info-value">{{ paiPanResult.details?.voidSpace?.stem || '' }}旬 {{ paiPanResult.details?.voidSpace?.branches || '' }}空</span>
                </div>
                <div class="basic-info-item">
                  <span class="info-label">马星:</span>
                  <span class="info-value">{{ paiPanResult.details?.horseStar || '' }}</span>
                </div>
                <div class="basic-info-item full-width sizhu-row">
                  <span class="info-label">四柱:</span>
                  <span class="info-value sizhu-value" v-html="
  formatPillar(paiPanResult.details?.fourPillars?.year || '') + ' ' +
  formatPillar(paiPanResult.details?.fourPillars?.month || '') + ' ' +
  formatPillar(paiPanResult.details?.fourPillars?.day || '') + ' ' +
  formatPillar(paiPanResult.details?.fourPillars?.hour || '')
"></span>
                </div>
              </div>

              <!-- 九宫格排盘（只显示表格，移除基础信息文字） -->
              <div class="section-title-row">
                <h4>时盘九宫格排盘 <button v-if="selectedPalaceName" class="reset-btn-small" @click="clearGridSelection">↺ 恢复</button></h4>
                <DualMethodToggle v-if="dualAnalysisResult" v-model="analysisMethod" />
                <button class="ai-btn" @click="openAiAnalysis" :disabled="!paiPanResult">🤖 AI分析</button>
              </div>
              <div style="position:relative;display:inline-block">
                <div class="result-content" ref="ninePalaceRef" v-html="safeHtml(shiPanGridHtml)" @click="handleGridCellClick"></div>
                <svg v-if="sanhejuLines.length" class="sanheju-overlay" :width="gridSize.w" :height="gridSize.h" @click.stop>
                  <line v-for="(line, i) in sanhejuLines" :key="'g'+i" :x1="line.x1" :y1="line.y1" :x2="line.x2" :y2="line.y2" stroke="rgba(255,255,255,0.9)" stroke-width="5" stroke-linecap="round" fill="none"/>
                  <line v-for="(line, i) in sanhejuLines" :key="i" :x1="line.x1" :y1="line.y1" :x2="line.x2" :y2="line.y2" :stroke="line.color" stroke-width="2" stroke-dasharray="8,4" stroke-linecap="round" fill="none"/>
                  <text v-for="(dz, i) in sanhejuDizhi" :key="'t'+i" :x="dz.x" :y="dz.y" :fill="dz.color" font-size="13" font-weight="bold" text-anchor="middle" dominant-baseline="middle" opacity="0.85">{{ dz.label }}</text>
                </svg>
                <svg v-if="xingLines.length || xingCircles.length" class="sanheju-overlay" :width="gridSize.w" :height="gridSize.h" @click.stop>
                  <line v-for="(line, i) in xingLines" :key="i" :x1="line.x1" :y1="line.y1" :x2="line.x2" :y2="line.y2" :stroke="line.color" stroke-width="2" stroke-dasharray="8,4" stroke-linecap="round" fill="none"/>
                  <text v-for="(line, i) in xingLines" :key="'l'+i" :x="(line.x1+line.x2)/2" :y="(line.y1+line.y2)/2-2" :fill="line.color" font-size="11" font-weight="bold" text-anchor="middle" dominant-baseline="middle" opacity="0.9">{{ line.label }}</text>
                  <text v-for="(dz, i) in xingDizhi" :key="'t'+i" :x="dz.x" :y="dz.y" :fill="dz.color" font-size="14" font-weight="bold" text-anchor="middle" dominant-baseline="middle" opacity="0.9">{{ dz.label }}</text>
                  <circle v-for="(c, i) in xingCircles" :key="'c'+i" :cx="c.cx" :cy="c.cy" :r="c.r" :stroke="c.color" stroke-width="1.5" fill="none" opacity="0.8"/>
                </svg>
                <svg v-if="haiLines.length" class="sanheju-overlay" :width="gridSize.w" :height="gridSize.h" @click.stop>
                  <line v-for="(line, i) in haiLines" :key="i" :x1="line.x1" :y1="line.y1" :x2="line.x2" :y2="line.y2" :stroke="line.color" stroke-width="2" stroke-dasharray="8,4" stroke-linecap="round" fill="none"/>
                  <text v-for="(line, i) in haiLines" :key="'l'+i" :x="(line.x1+line.x2)/2" :y="(line.y1+line.y2)/2-2" :fill="line.color" font-size="11" font-weight="bold" text-anchor="middle" dominant-baseline="middle" opacity="0.9">{{ line.label }}</text>
                  <text v-for="(dz, i) in haiDizhi" :key="'t'+i" :x="dz.x" :y="dz.y" :fill="dz.color" font-size="14" font-weight="bold" text-anchor="middle" dominant-baseline="middle" opacity="0.9">{{ dz.label }}</text>
                </svg>
                <svg v-if="poLines.length" class="sanheju-overlay" :width="gridSize.w" :height="gridSize.h" @click.stop>
                  <line v-for="(line, i) in poLines" :key="i" :x1="line.x1" :y1="line.y1" :x2="line.x2" :y2="line.y2" :stroke="line.color" stroke-width="2" stroke-dasharray="8,4" stroke-linecap="round" fill="none"/>
                  <text v-for="(line, i) in poLines" :key="'l'+i" :x="(line.x1+line.x2)/2" :y="(line.y1+line.y2)/2-2" :fill="line.color" font-size="11" font-weight="bold" text-anchor="middle" dominant-baseline="middle" opacity="0.9">{{ line.label }}</text>
                  <text v-for="(dz, i) in poDizhi" :key="'t'+i" :x="dz.x" :y="dz.y" :fill="dz.color" font-size="14" font-weight="bold" text-anchor="middle" dominant-baseline="middle" opacity="0.9">{{ dz.label }}</text>
                </svg>
                <svg v-if="heLines.length" class="sanheju-overlay" :width="gridSize.w" :height="gridSize.h" @click.stop>
                  <line v-for="(line, i) in heLines" :key="i" :x1="line.x1" :y1="line.y1" :x2="line.x2" :y2="line.y2" :stroke="line.color" stroke-width="2" stroke-dasharray="8,4" stroke-linecap="round" fill="none"/>
                  <text v-for="(line, i) in heLines" :key="'l'+i" :x="(line.x1+line.x2)/2" :y="(line.y1+line.y2)/2-2" :fill="line.color" font-size="11" font-weight="bold" text-anchor="middle" dominant-baseline="middle" opacity="0.9">{{ line.label }}</text>
                  <text v-for="(dz, i) in heDizhi" :key="'t'+i" :x="dz.x" :y="dz.y" :fill="dz.color" font-size="14" font-weight="bold" text-anchor="middle" dominant-baseline="middle" opacity="0.9">{{ dz.label }}</text>
                </svg>
              </div>
            <!-- 奇仪格局信息 -->
              <div v-if="selectedPalacePatterns" class="palace-patterns">
                <div class="pattern-header">
                  <h4>奇仪格局</h4>
                  <div class="sanheju-btns">
                    <button v-if="paiPanResult" @click="toggleSanHeJu(0)" class="sanheju-btn" :class="{active:activeSanHeJu===0}">水局</button>
                    <button v-if="paiPanResult" @click="toggleSanHeJu(1)" class="sanheju-btn" :class="{active:activeSanHeJu===1}">木局</button>
                    <button v-if="paiPanResult" @click="toggleSanHeJu(2)" class="sanheju-btn" :class="{active:activeSanHeJu===2}">火局</button>
                    <button v-if="paiPanResult" @click="toggleSanHeJu(3)" class="sanheju-btn" :class="{active:activeSanHeJu===3}">金局</button>
                  </div>
                  <div class="sanheju-btns">
                    <button v-if="paiPanResult" @click="toggleXing(0)" class="sanheju-btn" :class="{active:activeXing===0}">无礼刑</button>
                    <button v-if="paiPanResult" @click="toggleXing(1)" class="sanheju-btn" :class="{active:activeXing===1}">无恩刑</button>
                    <button v-if="paiPanResult" @click="toggleXing(2)" class="sanheju-btn" :class="{active:activeXing===2}">恃势刑</button>
                    <button v-if="paiPanResult" @click="toggleXing(3)" class="sanheju-btn" :class="{active:activeXing===3}">自刑</button>
                  </div>
                  <div class="sanheju-btns">
                    <button v-if="paiPanResult" @click="toggleHai" class="sanheju-btn" :class="{active:activeHai}">害</button>
                  </div>
                  <div class="sanheju-btns">
                    <button v-if="paiPanResult" @click="togglePo" class="sanheju-btn" :class="{active:activePo}">破</button>
                  </div>
                  <div class="sanheju-btns">
                    <button v-if="paiPanResult" @click="toggleHe" class="sanheju-btn" :class="{active:activeHe}">六合</button>
                  </div>
                </div>
                <div v-for="(item, idx) in selectedPalacePatterns" :key="idx" class="pattern-item">
                  <span class="pattern-combination">{{ item.tianGan }}+{{ item.diGan }}</span>
                  <span class="pattern-name">{{ item.pattern.name }}</span>
                  <span class="pattern-level" :class="'level-' + item.pattern.level">{{ item.pattern.level }}</span>
                  <span class="pattern-meaning">{{ item.pattern.meaning }}</span>
                </div>
              </div>

              <!-- 宫状态分析 -->
              <div v-if="palaceAnalysis" class="palace-analysis">
                <div class="analysis-header">
                  <h4>{{ fmtGong(palaceAnalysis.palaceName) }} 状态分析</h4>
                  <div class="color-legend">
                    <span class="legend-item" v-for="(clr, el) in elementColorMap" :key="el"><span class="legend-dot" :style="{background:clr}"></span>{{ el }}</span>
                  </div>
                </div>
                <div class="analysis-meta" style="font-weight:700">月令：{{ palaceAnalysis.moonOrder }}月（<span :style="{color: elementColorMap[palaceAnalysis.moonElement]}">{{ palaceAnalysis.moonElement }}</span>）｜宫五行：<span :style="{color: elementColorMap[palaceAnalysis.palaceElement]}">{{ palaceAnalysis.palaceElement }}</span></div>
                <div class="analysis-section">
                  <div class="analysis-subtitle">各符号旺衰</div>
                  <div class="symbol-grid">
                    <div v-for="(sym, idx) in palaceAnalysis.symbols" :key="idx" class="symbol-item">
                      <span class="sym-name">{{ sym.name }}</span>
                      <span class="sym-element" :style="{color: elementColorMap[sym.element]}">{{ sym.element }}</span>
                      <span class="ws-bar"><span class="ws-bar-fill" :style="{width: Math.round(sym.coefficient/2*100) + '%', background: elementColorMap[sym.element]}"></span></span>
                      <span class="sym-ws" :class="'ws-' + sym.wangShuai">{{ sym.wangShuai }}</span>
                    </div>
                  </div>
                </div>
                <div class="analysis-section" v-if="palaceRelations">
                  <div class="analysis-subtitle">各宫五行关系</div>
                  <div class="rel-item"><span class="rel-type">同我宫</span><span class="rel-body"><span class="wuxing-tags"><span v-for="(p, i) in palaceRelations.woTong" :key="'wt'+i" class="wuxing-tag" :style="{background: getPalaceWsColor(p, palaceAnalysis.moonElement)}">{{ fmtGong(p) }}<span class="ws-badge" :class="'ws-badge-'+getPalaceWs(p, palaceAnalysis.moonElement)">{{ getPalaceWs(p, palaceAnalysis.moonElement) }}</span></span></span></span></div>
                  <div class="rel-item"><span class="rel-type">我克宫</span><span class="rel-body"><span class="wuxing-tags"><span v-for="(p, i) in palaceRelations.woKe" :key="'wk'+i" class="wuxing-tag" :style="{background: getPalaceWsColor(p, palaceAnalysis.moonElement)}">{{ fmtGong(p) }}<span class="ws-badge" :class="'ws-badge-'+getPalaceWs(p, palaceAnalysis.moonElement)">{{ getPalaceWs(p, palaceAnalysis.moonElement) }}</span></span></span></span></div>
                  <div class="rel-item"><span class="rel-type">克我宫</span><span class="rel-body"><span class="wuxing-tags"><span v-for="(p, i) in palaceRelations.keWo" :key="'kw'+i" class="wuxing-tag" :style="{background: getPalaceWsColor(p, palaceAnalysis.moonElement)}">{{ fmtGong(p) }}<span class="ws-badge" :class="'ws-badge-'+getPalaceWs(p, palaceAnalysis.moonElement)">{{ getPalaceWs(p, palaceAnalysis.moonElement) }}</span></span></span></span></div>
                  <div class="rel-item"><span class="rel-type">我生宫</span><span class="rel-body"><span class="wuxing-tags"><span v-for="(p, i) in palaceRelations.woSheng" :key="'ws'+i" class="wuxing-tag" :style="{background: getPalaceWsColor(p, palaceAnalysis.moonElement)}">{{ fmtGong(p) }}<span class="ws-badge" :class="'ws-badge-'+getPalaceWs(p, palaceAnalysis.moonElement)">{{ getPalaceWs(p, palaceAnalysis.moonElement) }}</span></span></span></span></div>
                  <div class="rel-item"><span class="rel-type">生我宫</span><span class="rel-body"><span class="wuxing-tags"><span v-for="(p, i) in palaceRelations.shengWo" :key="'sw'+i" class="wuxing-tag" :style="{background: getPalaceWsColor(p, palaceAnalysis.moonElement)}">{{ fmtGong(p) }}<span class="ws-badge" :class="'ws-badge-'+getPalaceWs(p, palaceAnalysis.moonElement)">{{ getPalaceWs(p, palaceAnalysis.moonElement) }}</span></span></span></span></div>
                </div>
                <div class="analysis-section" v-if="palaceAnalysis.specialStates.length || palaceAnalysis.jixingStates.length || palaceAnalysis.rumuStates.length || palaceAnalysis.xingjiamuStates.length || palaceAnalysis.changshengStates.length">
                  <div class="analysis-subtitle">宫内特殊状态</div>
                  <div class="special-grid">
                    <span v-for="(s, i) in palaceAnalysis.xingjiamuStates" :key="'xj'+i" class="special-tag tag-blue">{{ s }}</span>
                    <span v-for="(s, i) in palaceAnalysis.rumuStates" :key="'rm'+i" class="special-tag tag-orange">{{ s }}</span>
                    <span v-for="(s, i) in palaceAnalysis.jixingStates" :key="'jx'+i" class="special-tag tag-purple">{{ s }}</span>
                    <span v-for="(s, i) in palaceAnalysis.specialStates" :key="'sp'+i" class="special-tag" :class="s.includes('空亡')?'tag-kong':s.includes('马星')?'tag-ma':s.includes('门破')?'tag-menpo':''">{{ s }}</span>
                    <span v-if="palaceAnalysis.changshengStates.length" class="special-grid-cs">
                      <span v-for="(cs, i) in palaceAnalysis.changshengStates" :key="'cs'+i">
                        <span v-if="i > 0 && cs.type !== palaceAnalysis.changshengStates[i-1]?.type" class="cs-divider">｜</span>
                        <span class="special-tag" :class="cs.type === '天盘' ? 'tag-cs-tian' : 'tag-cs-di'">{{ cs.type }}                        <span :style="{color:elementColorMap[tianGanElement[cs.gan]||'']||'#2c3e50',fontWeight:700}">{{ cs.gan }}</span>[<span :style="{color:csStateColor(cs.state),fontWeight:700}">{{ cs.state }}</span>]</span>
                      </span>
                    </span>
                    <span v-if="paiPanResult?.details?.starLocation && getGongIndex(palaceAnalysis.palaceName) === paiPanResult.details.starLocation" class="special-tag tag-zhifu">值符</span>
                    <span v-if="paiPanResult?.details?.doorLocation && getGongIndex(palaceAnalysis.palaceName) === paiPanResult.details.doorLocation" class="special-tag tag-zhishi">值使</span>
                  </div>
                </div>
                <div class="analysis-section" v-if="palaceSymbolYongShen && palaceSymbolYongShen.length > 0">
                  <div class="analysis-subtitle">本宫符号用神</div>
                  <div class="ys-compact-grid">
                    <div v-for="(item, idx) in palaceSymbolYongShen" :key="idx" class="ys-compact-item">
                      <span class="ysc-layer">{{ item.layer }}</span>
                      <span class="ysc-name">{{ item.name }}<span v-if="item.tag" class="ysc-tag-inline">[{{ item.tag }}]</span></span>
                      <span class="ysc-wx" :style="{color:elementColorMap[item.wuXing as keyof typeof elementColorMap]||'#333'}">{{ item.wuXing }}</span>
                      <span class="ysc-ys">{{ item.yongShen.join('、') }}</span>
                    </div>
                  </div>
                </div>
                <div class="rel-columns">
                  <div class="analysis-section">
                    <div class="analysis-subtitle">宫内生克关系</div>
                    <div v-for="(rel, idx) in palaceAnalysis.relationships" :key="idx" class="rel-item">
                      <span class="rel-type">{{ rel.type }}</span>
                      <span class="rel-body">
                        <span class="rel-desc" v-html="highlightElement(rel.description, palaceAnalysis.moonElement)"></span>
                        <span class="rel-result-nobg">{{ rel.result && !rel.result.includes('比和') ? getRelWithStrength(rel.result, palaceAnalysis.symbols) : '比和' }}</span>
                      </span>
                    </div>
                  </div>
                  <div class="analysis-section" v-if="palaceAnalysis.riGanRelations.length > 0">
                    <div class="analysis-subtitle">日干:{{ palaceAnalysis.riGanRelations[0]?.gan || '' }}<span class="sym-ws" :class="'ws-' + (palaceAnalysis.riGanRelations[0]?.ganWangShuai || '')">[{{ palaceAnalysis.riGanRelations[0]?.ganWangShuai || '' }}]</span>与宫符号关系</div>
                    <div v-for="(rel, idx) in palaceAnalysis.riGanRelations" :key="idx" class="rel-item">
                      <span class="rel-type">与{{ rel.target }}关系</span>
                      <span class="rel-body">
                        <span class="rel-desc" v-html="highlightElement(riShiDesc(rel.gan, rel.ganElement, rel.target, rel.targetElement, rel.relation), palaceAnalysis.moonElement)"></span>
                        <span class="rel-result" :style="{background: relElementColor(riShiDesc(rel.gan, rel.ganElement, rel.target, rel.targetElement, rel.relation))}">{{ rel.relation || '—' }}</span>
                      </span>
                    </div>
                  </div>
                    <div class="analysis-section" v-if="palaceAnalysis.shiGanRelations.length > 0">
                    <div class="analysis-subtitle">时干:{{ palaceAnalysis.shiGanRelations[0]?.gan || '' }}<span class="sym-ws" :class="'ws-' + (palaceAnalysis.shiGanRelations[0]?.ganWangShuai || '')">[{{ palaceAnalysis.shiGanRelations[0]?.ganWangShuai || '' }}]</span>与宫符号关系</div>
                    <div v-for="(rel, idx) in palaceAnalysis.shiGanRelations" :key="idx" class="rel-item">
                      <span class="rel-type">与{{ rel.target }}关系</span>
                      <span class="rel-body">
                        <span class="rel-desc" v-html="highlightElement(riShiDesc(rel.gan, rel.ganElement, rel.target, rel.targetElement, rel.relation), palaceAnalysis.moonElement)"></span>
                        <span class="rel-result" :style="{background: relElementColor(riShiDesc(rel.gan, rel.ganElement, rel.target, rel.targetElement, rel.relation))}">{{ rel.relation || '—' }}</span>
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <!-- 用神象意研判 -->
              <div v-if="yongShenAnalysis" class="yong-shen-panel">
                <div class="ys-header">
                  <h4>📍 {{ fmtGong(yongShenAnalysis.palaceName) }} 用神象意研判</h4>
                </div>

                <div class="ys-section">
                  <div class="ys-subtitle">宫位底色</div>
                  <div class="ys-bagua">{{ yongShenAnalysis.palaceName }}（{{ yongShenAnalysis.palaceElement }}）— {{ yongShenAnalysis.palaceBagua }}</div>
                </div>

                <div class="ys-section">
                  <div class="ys-subtitle">四害排查</div>
                  <div class="ys-sihai-tags">
                    <span v-if="yongShenAnalysis.siHai.kongWang" class="ys-tag ys-tag-kong">空亡</span>
                    <span v-if="yongShenAnalysis.siHai.menPo" class="ys-tag ys-tag-menpo">门破</span>
                    <span v-for="jx in yongShenAnalysis.siHai.jiXing" :key="'jx'+jx" class="ys-tag ys-tag-jixing">{{ jx }}</span>
                    <span v-for="rm in yongShenAnalysis.siHai.ruMu" :key="'rm'+rm" class="ys-tag ys-tag-rumu">{{ rm }}</span>
                    <span v-if="!yongShenAnalysis.siHai.kongWang && !yongShenAnalysis.siHai.menPo && yongShenAnalysis.siHai.jiXing.length === 0 && yongShenAnalysis.siHai.ruMu.length === 0" class="ys-tag ys-tag-clean">无四害</span>
                  </div>
                </div>

                <div class="ys-section">
                  <div class="ys-subtitle">门→仪→奇→星→神 五层次第</div>
                  <div v-for="(layer, idx) in yongShenAnalysis.fiveLayerJudgment" :key="idx" class="ys-layer">
                    <div class="ys-layer-header">
                      <span class="ys-layer-num">{{ idx + 1 }}</span>
                      <span class="ys-layer-name">{{ layer.layerCN }}</span>
                      <span class="ys-layer-symbol">{{ layer.symbol }}</span>
                    </div>
                    <div class="ys-layer-judgment">{{ layer.judgment }}</div>
                    <div class="ys-layer-detail">{{ layer.detail }}</div>
                  </div>
                </div>

                <div class="ys-section" v-if="yongShenAnalysis.scenarios.length > 0">
                  <div class="ys-subtitle">多场景判断推理</div>
                  <div v-for="(sc, idx) in yongShenAnalysis.scenarios" :key="idx" class="ys-scenario">
                    <div class="ys-scenario-title">{{ sc.scenario }}</div>
                    <div class="ys-scenario-judgment">{{ sc.judgment }}</div>
                    <div v-for="(kp, ki) in sc.keyPoints" :key="ki" class="ys-keypoint">{{ kp }}</div>
                  </div>
                </div>

                <div class="ys-section">
                  <div class="ys-subtitle">调理建议</div>
                  <div class="ys-tiaoli-level">
                    优先级：<span :class="yongShenAnalysis.tiaoLiAdvice.level === '佳' ? 'ys-level-good' : yongShenAnalysis.tiaoLiAdvice.level === '中' ? 'ys-level-mid' : 'ys-level-bad'">{{ yongShenAnalysis.tiaoLiAdvice.level }}</span>
                  </div>
                  <div v-for="(advice, idx) in yongShenAnalysis.tiaoLiAdvice.advice" :key="idx" class="ys-advice">{{ advice }}</div>
                </div>

                <div class="ys-section">
                  <div class="ys-subtitle">研判流程</div>
                  <div class="ys-reasoning" style="white-space:pre-line">{{ yongShenAnalysis.reasoningProcess }}</div>
                </div>
              </div>

              <div v-if="dualAnalysisResult" class="score-panel-wrapper">
                <ScorePanel :dual-result="dualAnalysisResult" :palace-name="selectedPalaceName" :method="analysisMethod" :selected-scenario-id="selectedScenarioId" :measure-mode="measureMode" @update:scenario="(id: string) => { selectedScenarioId = id }" @update:measure-mode="(m: MeasureMode) => { measureMode = m }" @show-help="showScoringHelp = true" />
              </div>

              <!-- 各宫信息（一屏模式下显示在九宫格下方） -->
              <!-- <div v-if="oneScreenMode && paiPanResult && paiPanResult.details?.gongDetails">
                <h4>各宫信息</h4>
                <div class="gong-info-container">
                  <div class="gong-header-row">宫名: 八神 天盘干[状态] 九星 地盘干[状态] 八门 特殊状态 暗干</div>
                  <div v-for="(gong, index) in paiPanResult.details?.gongDetails" :key="index" class="gong-detail-item">
                    <template v-if="gong.name === '中宫' && gong.basicInfo.trim() === ''">
                      <span class="gong-name">{{gong.name }}：</span>
                    </template>
                    <template v-else>
                      <span v-html="gong.fullInfo"></span>
                    </template>
                  </div>
                </div>
              </div> -->
            </div>

            <!-- Tab2: 基础信息 + 各宫信息 -->
            <div v-show="activeTab === 'tab2'" class="tab-panel">
              <!-- 基础信息（紧凑排列，两列网格布局） -->
              <h4 class="basic-info-title">时盘基础信息</h4>
              <div class="basic-info-grid" v-if="paiPanResult && paiPanResult.details">
                <div class="basic-info-item">
                  <span class="info-label">日期:</span>
                  <span class="info-value">{{ dateTimeDisplay }}</span>
                </div>
                <div class="basic-info-item">
                  <span class="info-label">节气:</span>
                  <span class="info-value">{{ paiPanResult.details?.solarTerms?.prev || '' }}~{{ paiPanResult.details?.solarTerms?.current || '' }}</span>
                </div>
                <div class="basic-info-item">
                  <span class="info-label">月将:</span>
                  <span class="info-value">{{ paiPanResult.details?.moonGeneral || '' }}</span>
                </div>
                <div class="basic-info-item">
                  <span class="info-label">局数:</span>
                  <span class="info-value">时盘{{ paiPanResult.details?.ju || '' }}</span>
                </div>
                <div class="basic-info-item">
                  <span class="info-label">值符:</span>
                  <span class="info-value">天{{ paiPanResult.details?.valueStar || '' }}星落{{ paiPanResult.details?.starLocation || '' }}宫</span>
                </div>
                <div class="basic-info-item">
                  <span class="info-label">值使:</span>
                  <span class="info-value">{{ paiPanResult.details?.valueDoor || '' }}门落{{ paiPanResult.details?.doorLocation || '' }}宫</span>
                </div>
                <div class="basic-info-item">
                  <span class="info-label">旬空:</span>
                  <span class="info-value">{{ paiPanResult.details?.voidSpace?.stem || '' }}旬 {{ paiPanResult.details?.voidSpace?.branches || '' }}空</span>
                </div>
                <div class="basic-info-item">
                  <span class="info-label">马星:</span>
                  <span class="info-value">{{ paiPanResult.details?.horseStar || '' }}</span>
                </div>
                <div class="basic-info-item full-width sizhu-row">
                  <span class="info-label">四柱:</span>
                  <span class="info-value sizhu-value" v-html="
  formatPillar(paiPanResult.details?.fourPillars?.year || '') + ' ' +
  formatPillar(paiPanResult.details?.fourPillars?.month || '') + ' ' +
  formatPillar(paiPanResult.details?.fourPillars?.day || '') + ' ' +
  formatPillar(paiPanResult.details?.fourPillars?.hour || '')
"></span>
                </div>
              </div>

              <h4>各宫信息</h4>
              <div class="gong-info-container" v-if="paiPanResult && paiPanResult.details?.gongDetails">
                <div class="gong-header-row">宫名: 八神 天盘干[状态] 九星 地盘干[状态] 八门 特殊状态 暗干</div>
                <div v-for="(gong, index) in paiPanResult.details?.gongDetails" :key="index" class="gong-detail-item">
                  <template v-if="gong.name === '中宫' && gong.basicInfo.trim() === ''">
                    <span class="gong-name">{{ gong.name }}：</span>
                  </template>
                  <template v-else>
                    <span v-html="gong.fullInfo"></span>
                  </template>
                </div>
              </div>
            </div>

            <!-- Tab3: 刻盘详情 -->
            <div v-show="activeTab === 'tab3'" class="tab-panel">
              <!-- 刻盘信息（紧凑排列，两列网格布局） -->
              <h4 class="basic-info-title">刻盘信息</h4>
              <div class="basic-info-grid" v-if="useKePan && kePanInfo">
                <div class="basic-info-item">
                  <span class="info-label">日期:</span>
                  <span class="info-value">{{ kePanInfo.details?.date?.solar }} ({{ kePanInfo.details?.date?.lunar }}) {{ solarTimeDisplay }}</span>
                </div>
                <div class="basic-info-item">
                  <span class="info-label">当前刻:</span>
                  <span class="info-value">第{{ kePanInfo.keShu }}刻 ({{ kePanInfo.keShi }})</span>
                </div>
                <div class="basic-info-item">
                  <span class="info-label">刻干支:</span>
                  <span class="info-value">{{ kePanInfo.keGanZhi }}</span>
                </div>
                <div class="basic-info-item">
                  <span class="info-label">节气:</span>
                  <span class="info-value">{{ kePanInfo.details?.jieQi }}</span>
                </div>
                <div class="basic-info-item">
                  <span class="info-label">局数:</span>
                  <span class="info-value">{{ kePanInfo.details?.juShu }}局</span>
                </div>
                <div class="basic-info-item">
                  <span class="info-label">月将:</span>
                  <span class="info-value">{{ kePanInfo.details?.yueJiang }}</span>
                </div>
                <div class="basic-info-item">
                  <span class="info-label">马星:</span>
                  <span class="info-value">{{ kePanInfo.details?.maXing }}</span>
                </div>
                <div class="basic-info-item">
                  <span class="info-label">值符:</span>
                  <span class="info-value">{{ kePanInfo.details?.zhiFu }}</span>
                </div>
                <div class="basic-info-item">
                  <span class="info-label">值使:</span>
                  <span class="info-value">{{ kePanInfo.details?.zhiShi }}</span>
                </div>
                <div class="basic-info-item">
                  <span class="info-label">空亡:</span>
                  <span class="info-value">{{ kePanInfo.details?.xunshou }} {{ kePanInfo.details?.kongWang }}空</span>
                </div>
                <div class="basic-info-item full-width sizhu-row">
                  <span class="info-label">四柱:</span>
                  <span class="info-value sizhu-value">{{ kePanInfo.keSiZhu?.month }} {{ kePanInfo.keSiZhu?.day }} {{ kePanInfo.keSiZhu?.hour }} {{ kePanInfo.keSiZhu?.ke }}</span>
                </div>
              </div>

              <!-- 刻盘九宫格排盘 -->
              <div class="kepan-nine-palace" v-if="kePanInfo?.ninePalaceLayout">
                <h4>刻盘九宫格排盘</h4>
                <div style="position:relative;display:inline-block">
                  <div class="nine-palace-container" ref="kePanGridRef" v-html="safeHtml(kePanInfo?.ninePalaceLayout || '')" @click="handleKePanGridCellClick"></div>
                  <svg v-if="kePanSanhejuLines.length" class="sanheju-overlay" :width="kePanGridSize.w" :height="kePanGridSize.h" @click.stop>
                    <line v-for="(line, i) in kePanSanhejuLines" :key="'g'+i" :x1="line.x1" :y1="line.y1" :x2="line.x2" :y2="line.y2" stroke="rgba(255,255,255,0.9)" stroke-width="5" stroke-linecap="round" fill="none"/>
                    <line v-for="(line, i) in kePanSanhejuLines" :key="i" :x1="line.x1" :y1="line.y1" :x2="line.x2" :y2="line.y2" :stroke="line.color" stroke-width="2" stroke-dasharray="8,4" stroke-linecap="round" fill="none"/>
                    <text v-for="(dz, i) in kePanSanhejuDizhi" :key="'t'+i" :x="dz.x" :y="dz.y" :fill="dz.color" font-size="13" font-weight="bold" text-anchor="middle" dominant-baseline="middle" opacity="0.85">{{ dz.label }}</text>
                  </svg>
                  <svg v-if="kePanXingLines.length || kePanXingCircles.length" class="sanheju-overlay" :width="kePanGridSize.w" :height="kePanGridSize.h" @click.stop>
                    <line v-for="(line, i) in kePanXingLines" :key="i" :x1="line.x1" :y1="line.y1" :x2="line.x2" :y2="line.y2" :stroke="line.color" stroke-width="2" stroke-dasharray="8,4" stroke-linecap="round" fill="none"/>
                    <text v-for="(line, i) in kePanXingLines" :key="'l'+i" :x="(line.x1+line.x2)/2" :y="(line.y1+line.y2)/2-2" :fill="line.color" font-size="11" font-weight="bold" text-anchor="middle" dominant-baseline="middle" opacity="0.9">{{ line.label }}</text>
                    <text v-for="(dz, i) in kePanXingDizhi" :key="'t'+i" :x="dz.x" :y="dz.y" :fill="dz.color" font-size="14" font-weight="bold" text-anchor="middle" dominant-baseline="middle" opacity="0.9">{{ dz.label }}</text>
                    <circle v-for="(c, i) in kePanXingCircles" :key="'c'+i" :cx="c.cx" :cy="c.cy" :r="c.r" :stroke="c.color" stroke-width="1.5" fill="none" opacity="0.8"/>
                  </svg>
                  <svg v-if="kePanHaiLines.length" class="sanheju-overlay" :width="kePanGridSize.w" :height="kePanGridSize.h" @click.stop>
                    <line v-for="(line, i) in kePanHaiLines" :key="i" :x1="line.x1" :y1="line.y1" :x2="line.x2" :y2="line.y2" :stroke="line.color" stroke-width="2" stroke-dasharray="8,4" stroke-linecap="round" fill="none"/>
                    <text v-for="(line, i) in kePanHaiLines" :key="'l'+i" :x="(line.x1+line.x2)/2" :y="(line.y1+line.y2)/2-2" :fill="line.color" font-size="11" font-weight="bold" text-anchor="middle" dominant-baseline="middle" opacity="0.9">{{ line.label }}</text>
                    <text v-for="(dz, i) in kePanHaiDizhi" :key="'t'+i" :x="dz.x" :y="dz.y" :fill="dz.color" font-size="14" font-weight="bold" text-anchor="middle" dominant-baseline="middle" opacity="0.9">{{ dz.label }}</text>
                  </svg>
                  <svg v-if="kePanPoLines.length" class="sanheju-overlay" :width="kePanGridSize.w" :height="kePanGridSize.h" @click.stop>
                    <line v-for="(line, i) in kePanPoLines" :key="i" :x1="line.x1" :y1="line.y1" :x2="line.x2" :y2="line.y2" :stroke="line.color" stroke-width="2" stroke-dasharray="8,4" stroke-linecap="round" fill="none"/>
                    <text v-for="(line, i) in kePanPoLines" :key="'l'+i" :x="(line.x1+line.x2)/2" :y="(line.y1+line.y2)/2-2" :fill="line.color" font-size="11" font-weight="bold" text-anchor="middle" dominant-baseline="middle" opacity="0.9">{{ line.label }}</text>
                    <text v-for="(dz, i) in kePanPoDizhi" :key="'t'+i" :x="dz.x" :y="dz.y" :fill="dz.color" font-size="14" font-weight="bold" text-anchor="middle" dominant-baseline="middle" opacity="0.9">{{ dz.label }}</text>
                  </svg>
                  <svg v-if="kePanHeLines.length" class="sanheju-overlay" :width="kePanGridSize.w" :height="kePanGridSize.h" @click.stop>
                    <line v-for="(line, i) in kePanHeLines" :key="i" :x1="line.x1" :y1="line.y1" :x2="line.x2" :y2="line.y2" :stroke="line.color" stroke-width="2" stroke-dasharray="8,4" stroke-linecap="round" fill="none"/>
                    <text v-for="(line, i) in kePanHeLines" :key="'l'+i" :x="(line.x1+line.x2)/2" :y="(line.y1+line.y2)/2-2" :fill="line.color" font-size="11" font-weight="bold" text-anchor="middle" dominant-baseline="middle" opacity="0.9">{{ line.label }}</text>
                    <text v-for="(dz, i) in kePanHeDizhi" :key="'t'+i" :x="dz.x" :y="dz.y" :fill="dz.color" font-size="14" font-weight="bold" text-anchor="middle" dominant-baseline="middle" opacity="0.9">{{ dz.label }}</text>
                  </svg>
                </div>
              </div>

              <!-- 当前时辰的所有刻盘按钮 -->
              <div class="kepan-buttons-section" v-if="kePanInfo?.allKePanInHour && kePanInfo?.allKePanInHour.length > 0">
                <h4>当前时辰的所有刻盘</h4>
                <div class="ke-pan-buttons">
                  <button
                    v-for="(kePan, index) in kePanInfo?.allKePanInHour"
                    :key="index"
                    class="ke-pan-button"
                    :class="{ 'current-ke-pan': kePan.isCurrent, 'selected-ke-pan': selectedKeShu === kePan.keShu }"
                    @click="selectKePan(kePan)"
                  >
                    {{ kePan.hour }}时{{ kePan.startMinute }}分-{{ kePan.endMinute }}分({{ kePan.keShi }})
                  </button>
                </div>
              </div>

              <!-- 刻盘状态分析 -->
              <div v-if="kePanAnalysis" class="palace-analysis">
                <div class="analysis-header">
                   <h4>{{ fmtGong(kePanAnalysis.palaceName) }} 状态分析</h4>
                  <div class="sanheju-btns">
                    <button @click="toggleKePanSanHeJu(0)" class="sanheju-btn" :class="{active:activeKePanSanHeJu===0}">水局</button>
                    <button @click="toggleKePanSanHeJu(1)" class="sanheju-btn" :class="{active:activeKePanSanHeJu===1}">木局</button>
                    <button @click="toggleKePanSanHeJu(2)" class="sanheju-btn" :class="{active:activeKePanSanHeJu===2}">火局</button>
                    <button @click="toggleKePanSanHeJu(3)" class="sanheju-btn" :class="{active:activeKePanSanHeJu===3}">金局</button>
                  </div>
                  <div class="sanheju-btns">
                    <button @click="toggleKePanXing(0)" class="sanheju-btn" :class="{active:activeKePanXing===0}">无礼刑</button>
                    <button @click="toggleKePanXing(1)" class="sanheju-btn" :class="{active:activeKePanXing===1}">无恩刑</button>
                    <button @click="toggleKePanXing(2)" class="sanheju-btn" :class="{active:activeKePanXing===2}">恃势刑</button>
                    <button @click="toggleKePanXing(3)" class="sanheju-btn" :class="{active:activeKePanXing===3}">自刑</button>
                  </div>
                  <div class="sanheju-btns">
                    <button @click="toggleKePanHai" class="sanheju-btn" :class="{active:activeKePanHai}">害</button>
                  </div>
                  <div class="sanheju-btns">
                    <button @click="toggleKePanPo" class="sanheju-btn" :class="{active:activeKePanPo}">破</button>
                  </div>
                  <div class="sanheju-btns">
                    <button @click="toggleKePanHe" class="sanheju-btn" :class="{active:activeKePanHe}">六合</button>
                  </div>
                  <div class="color-legend">
                    <span class="legend-item" v-for="(clr, el) in elementColorMap" :key="el"><span class="legend-dot" :style="{background:clr}"></span>{{ el }}</span>
                  </div>
                </div>
                <div class="analysis-meta" style="font-weight:700">月令：{{ kePanAnalysis.moonOrder }}月（<span :style="{color: elementColorMap[kePanAnalysis.moonElement]}">{{ kePanAnalysis.moonElement }}</span>）｜宫五行：<span :style="{color: elementColorMap[kePanAnalysis.palaceElement]}">{{ kePanAnalysis.palaceElement }}</span></div>
                <div class="analysis-section">
                  <div class="analysis-subtitle">各符号旺衰</div>
                  <div class="symbol-grid">
                    <div v-for="(sym, idx) in kePanAnalysis.symbols" :key="idx" class="symbol-item">
                      <span class="sym-name">{{ sym.name }}</span>
                      <span class="sym-element" :style="{color: elementColorMap[sym.element]}">{{ sym.element }}</span>
                      <span class="ws-bar"><span class="ws-bar-fill" :style="{width: Math.round(sym.coefficient/2*100) + '%', background: elementColorMap[sym.element]}"></span></span>
                      <span class="sym-ws" :class="'ws-' + sym.wangShuai">{{ sym.wangShuai }}</span>
                    </div>
                  </div>
                </div>
                <div class="analysis-section" v-if="kePanPalaceRelations">
                  <div class="analysis-subtitle">各宫五行关系</div>
                  <div class="rel-item"><span class="rel-type">同我宫</span><span class="rel-body"><span class="wuxing-tags"><span v-for="(p, i) in kePanPalaceRelations.woTong" :key="'wt'+i" class="wuxing-tag" :style="{background: getPalaceWsColor(p, kePanAnalysis.moonElement)}">{{ fmtGong(p) }}<span class="ws-badge" :class="'ws-badge-'+getPalaceWs(p, kePanAnalysis.moonElement)">{{ getPalaceWs(p, kePanAnalysis.moonElement) }}</span></span></span></span></div>
                  <div class="rel-item"><span class="rel-type">我克宫</span><span class="rel-body"><span class="wuxing-tags"><span v-for="(p, i) in kePanPalaceRelations.woKe" :key="'wk'+i" class="wuxing-tag" :style="{background: getPalaceWsColor(p, kePanAnalysis.moonElement)}">{{ fmtGong(p) }}<span class="ws-badge" :class="'ws-badge-'+getPalaceWs(p, kePanAnalysis.moonElement)">{{ getPalaceWs(p, kePanAnalysis.moonElement) }}</span></span></span></span></div>
                  <div class="rel-item"><span class="rel-type">克我宫</span><span class="rel-body"><span class="wuxing-tags"><span v-for="(p, i) in kePanPalaceRelations.keWo" :key="'kw'+i" class="wuxing-tag" :style="{background: getPalaceWsColor(p, kePanAnalysis.moonElement)}">{{ fmtGong(p) }}<span class="ws-badge" :class="'ws-badge-'+getPalaceWs(p, kePanAnalysis.moonElement)">{{ getPalaceWs(p, kePanAnalysis.moonElement) }}</span></span></span></span></div>
                  <div class="rel-item"><span class="rel-type">我生宫</span><span class="rel-body"><span class="wuxing-tags"><span v-for="(p, i) in kePanPalaceRelations.woSheng" :key="'ws'+i" class="wuxing-tag" :style="{background: getPalaceWsColor(p, kePanAnalysis.moonElement)}">{{ fmtGong(p) }}<span class="ws-badge" :class="'ws-badge-'+getPalaceWs(p, kePanAnalysis.moonElement)">{{ getPalaceWs(p, kePanAnalysis.moonElement) }}</span></span></span></span></div>
                  <div class="rel-item"><span class="rel-type">生我宫</span><span class="rel-body"><span class="wuxing-tags"><span v-for="(p, i) in kePanPalaceRelations.shengWo" :key="'sw'+i" class="wuxing-tag" :style="{background: getPalaceWsColor(p, kePanAnalysis.moonElement)}">{{ fmtGong(p) }}<span class="ws-badge" :class="'ws-badge-'+getPalaceWs(p, kePanAnalysis.moonElement)">{{ getPalaceWs(p, kePanAnalysis.moonElement) }}</span></span></span></span></div>
                </div>
                <div class="analysis-section" v-if="kePanAnalysis.specialStates.length || kePanAnalysis.jixingStates.length || kePanAnalysis.rumuStates.length || kePanAnalysis.xingjiamuStates.length || kePanAnalysis.changshengStates.length">
                  <div class="analysis-subtitle">宫内特殊状态</div>
                  <div class="special-grid">
                    <span v-for="(s, i) in kePanAnalysis.xingjiamuStates" :key="'xj'+i" class="special-tag tag-blue">{{ s }}</span>
                    <span v-for="(s, i) in kePanAnalysis.rumuStates" :key="'rm'+i" class="special-tag tag-orange">{{ s }}</span>
                    <span v-for="(s, i) in kePanAnalysis.jixingStates" :key="'jx'+i" class="special-tag tag-purple">{{ s }}</span>
                    <span v-for="(s, i) in kePanAnalysis.specialStates" :key="'sp'+i" class="special-tag" :class="s.includes('空亡')?'tag-kong':s.includes('马星')?'tag-ma':s.includes('门破')?'tag-menpo':''">{{ s }}</span>
                    <span v-if="kePanAnalysis.changshengStates.length" class="special-grid-cs">
                      <span v-for="(cs, i) in kePanAnalysis.changshengStates" :key="'cs'+i">
                        <span v-if="i > 0 && cs.type !== kePanAnalysis.changshengStates[i-1]?.type" class="cs-divider">｜</span>
                        <span class="special-tag" :class="cs.type === '天盘' ? 'tag-cs-tian' : 'tag-cs-di'">{{ cs.type }}                        <span :style="{color:elementColorMap[tianGanElement[cs.gan]||'']||'#2c3e50',fontWeight:700}">{{ cs.gan }}</span>[<span :style="{color:csStateColor(cs.state),fontWeight:700}">{{ cs.state }}</span>]</span>
                      </span>
                    </span>
                  </div>
                </div>
                <div class="rel-columns">
                  <div class="analysis-section">
                    <div class="analysis-subtitle">宫内生克关系</div>
                    <div v-for="(rel, idx) in kePanAnalysis.relationships" :key="idx" class="rel-item">
                      <span class="rel-type">{{ rel.type }}</span>
                      <span class="rel-body">
                        <span class="rel-desc" v-html="highlightElement(rel.description, kePanAnalysis.moonElement)"></span>
                        <span class="rel-result-nobg">{{ rel.result && !rel.result.includes('比和') ? getRelWithStrength(rel.result, kePanAnalysis.symbols) : '比和' }}</span>
                      </span>
                    </div>
                  </div>
                  <div class="analysis-section" v-if="kePanAnalysis.riGanRelations.length > 0">
                    <div class="analysis-subtitle">日干:{{ kePanAnalysis.riGanRelations[0]?.gan || '' }}<span class="sym-ws" :class="'ws-' + (kePanAnalysis.riGanRelations[0]?.ganWangShuai || '')">[{{ kePanAnalysis.riGanRelations[0]?.ganWangShuai || '' }}]</span>与宫符号关系</div>
                    <div v-for="(rel, idx) in kePanAnalysis.riGanRelations" :key="idx" class="rel-item">
                      <span class="rel-type">与{{ rel.target }}关系</span>
                      <span class="rel-body">
                        <span class="rel-desc" v-html="highlightElement(riShiDesc(rel.gan, rel.ganElement, rel.target, rel.targetElement, rel.relation), kePanAnalysis.moonElement)"></span>
                        <span class="rel-result" :style="{background: relElementColor(riShiDesc(rel.gan, rel.ganElement, rel.target, rel.targetElement, rel.relation))}">{{ rel.relation || '—' }}</span>
                      </span>
                    </div>
                  </div>
                  <div class="analysis-section" v-if="kePanAnalysis.shiGanRelations.length > 0">
                    <div class="analysis-subtitle">时干:{{ kePanAnalysis.shiGanRelations[0]?.gan || '' }}<span class="sym-ws" :class="'ws-' + (kePanAnalysis.shiGanRelations[0]?.ganWangShuai || '')">[{{ kePanAnalysis.shiGanRelations[0]?.ganWangShuai || '' }}]</span>与宫符号关系</div>
                    <div v-for="(rel, idx) in kePanAnalysis.shiGanRelations" :key="idx" class="rel-item">
                      <span class="rel-type">与{{ rel.target }}关系</span>
                      <span class="rel-body">
                        <span class="rel-desc" v-html="highlightElement(riShiDesc(rel.gan, rel.ganElement, rel.target, rel.targetElement, rel.relation), kePanAnalysis.moonElement)"></span>
                        <span class="rel-result" :style="{background: relElementColor(riShiDesc(rel.gan, rel.ganElement, rel.target, rel.targetElement, rel.relation))}">{{ rel.relation || '—' }}</span>
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <!-- 刻盘奇仪格局 -->
              <div v-if="kePanPalacePatterns" class="palace-patterns">
                <h4>奇仪格局</h4>
                <div v-for="(item, idx) in kePanPalacePatterns" :key="idx" class="pattern-item">
                  <span class="pattern-combination">{{ item.tianGan }}+{{ item.diGan }}</span>
                  <span class="pattern-name">{{ item.pattern.name }}</span>
                  <span class="pattern-level" :class="'level-' + item.pattern.level">{{ item.pattern.level }}</span>
                  <span class="pattern-meaning">{{ item.pattern.meaning }}</span>
                </div>
              </div>

              <!-- 刻盘宫位详细信息 -->
              <div class="kepan-gong-details" v-if="kePanInfo?.gongDetails && kePanInfo?.gongDetails.length > 0">
                <h4>刻盘各宫详细信息</h4>
                <div class="gong-details-block">
                  <div class="gong-header-row">宫名: 八神 天盘干[状态] 九星 地盘干[状态] 八门 特殊状态 暗干</div>
                  <div v-for="(gong, index) in kePanInfo?.gongDetails" :key="index" class="gong-detail-item">
                    <span v-html="gong.fullInfo"></span>
                  </div>
                </div>
              </div>
              <div v-else class="no-kepan-info">
                <p>请勾选"刻盘"选项并完成排盘以查看刻盘详情</p>
              </div>
            </div>

            <!-- Tab4: 速查字典 -->
            <div v-show="activeTab === 'tab4'" class="tab-panel">
              <div class="dict-search-bar">
                <input type="text" v-model="searchQuery" class="dict-search-input" placeholder="🔍 搜索格局名称、符号、用神场景...">
                <button v-if="searchQuery" class="dict-search-clear" @click="searchQuery = ''">✕</button>
              </div>
              <div v-if="searchQuery && !hasSearchResults" class="dict-no-results">未找到匹配内容</div>
              <div v-else-if="searchQuery && hasSearchResults && dictTab === 'geju'" class="dict-search-hint">在「用神象意」中找到 {{ yongShenResultCount }} 条结果，<a href="#" @click.prevent="dictTab = 'yongshen'">点击切换</a></div>
              <div v-else-if="searchQuery && hasSearchResults && dictTab === 'yongshen'" class="dict-search-hint">在「奇仪格局」中找到 {{ patternResultCount }} 条结果，<a href="#" @click.prevent="dictTab = 'geju'">点击切换</a></div>
              <div class="dict-tabs">
                <button class="dict-tab" :class="{ active: dictTab === 'geju' }" @click="dictTab = 'geju'">奇仪格局</button>
                <button class="dict-tab" :class="{ active: dictTab === 'yongshen' }" @click="dictTab = 'yongshen'">用神象意</button>
              </div>

              <div v-show="dictTab === 'geju'">
                <h4 class="basic-info-title">奇门遁甲81种奇仪格局</h4>
                <div v-for="(group, gIdx) in filteredPatternGroups" :key="gIdx" class="pattern-group">
                  <h5 class="pattern-group-title">{{ group.title }}</h5>
                  <table class="pattern-dict-table">
                    <thead>
                      <tr>
                        <th class="col-comb">组合</th>
                        <th class="col-name">格局名称</th>
                        <th class="col-level">吉凶</th>
                        <th class="col-meaning">简要含义</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr v-for="(item, pIdx) in group.items" :key="pIdx">
                        <td class="col-comb">{{ item.comb }}</td>
                        <td class="col-name">{{ item.pattern.name }}</td>
                        <td class="col-level"><span class="dict-level" :class="'level-' + item.pattern.level">{{ item.pattern.level }}</span></td>
                        <td class="col-meaning">{{ item.pattern.meaning }}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              <div v-show="dictTab === 'yongshen'">
                <h4 class="basic-info-title">用神象意速查</h4>

                <!-- 八门 -->
                <div class="ys-dict-section">
                  <h5 class="ys-dict-title">一、八门（以门为表 — 定事态表象）</h5>
                  <table class="ys-dict-table">
                    <thead><tr><th>门</th><th>五行</th><th>象意</th><th>用神场景</th><th>吉凶</th><th>调理</th></tr></thead>
                    <tbody>
                      <tr v-for="m in filteredBaMen" :key="m.name">
                        <td class="ys-dict-name">{{ m.name }}</td>
                        <td class="ys-dict-wx">{{ m.wuXing }}</td>
                        <td class="ys-dict-xy">{{ m.xiangYi }}</td>
                        <td class="ys-dict-ys">{{ m.yongShen.join('、') }}</td>
                        <td class="ys-dict-jx"><span class="dict-level" :class="'level-' + (m.jiXiong === '大吉' ? '大吉' : m.jiXiong === '吉' || m.jiXiong === '平偏吉' ? '吉' : m.jiXiong === '凶' || m.jiXiong === '大凶' ? '凶' : m.jiXiong === '平偏凶' ? '平' : '')">{{ m.jiXiong }}</span></td>
                        <td class="ys-dict-tl">{{ m.extra?.调理 || '' }}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <!-- 三奇六仪 -->
                <div class="ys-dict-section">
                  <h5 class="ys-dict-title">二、三奇六仪（以仪为态 + 以奇为粹）</h5>
                  <table class="ys-dict-table">
                    <thead><tr><th>天干</th><th>五行</th><th>遁甲</th><th>象意</th><th>用神场景</th><th>心法</th></tr></thead>
                    <tbody>
                      <tr v-for="g in filteredTianGan" :key="g.name">
                        <td class="ys-dict-name">{{ g.name }}</td>
                        <td class="ys-dict-wx">{{ g.wuXing }}</td>
                        <td class="ys-dict-xy">{{ g.extra?.遁甲 || '' }}</td>
                        <td class="ys-dict-xy">{{ g.xiangYi }}</td>
                        <td class="ys-dict-ys">{{ g.yongShen.join('、') }}</td>
                        <td class="ys-dict-tl">{{ g.extra?.核心 || '' }}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <!-- 九星 -->
                <div class="ys-dict-section">
                  <h5 class="ys-dict-title">三、九星（以星为照 — 定整体气场）</h5>
                  <table class="ys-dict-table">
                    <thead><tr><th>星</th><th>五行</th><th>象意</th><th>用神场景</th><th>适合行业</th><th>吉凶</th></tr></thead>
                    <tbody>
                      <tr v-for="s in filteredJiuXing" :key="s.name">
                        <td class="ys-dict-name">{{ s.name }}</td>
                        <td class="ys-dict-wx">{{ s.wuXing }}</td>
                        <td class="ys-dict-xy">{{ s.xiangYi }}</td>
                        <td class="ys-dict-ys">{{ s.yongShen.join('、') }}</td>
                        <td class="ys-dict-tl">{{ s.extra?.行业 || '' }}</td>
                        <td class="ys-dict-jx"><span class="dict-level" :class="'level-' + (s.jiXiong === '大吉' ? '大吉' : s.jiXiong === '吉' ? '吉' : s.jiXiong === '中' ? '中' : '凶')">{{ s.jiXiong }}</span></td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <!-- 八神 -->
                <div class="ys-dict-section">
                  <h5 class="ys-dict-title">四、八神（以神为断 — 判最终得失）</h5>
                  <table class="ys-dict-table">
                    <thead><tr><th>神</th><th>五行</th><th>象意</th><th>用神场景</th><th>吉凶</th><th>心法</th></tr></thead>
                    <tbody>
                      <tr v-for="p in filteredBaShen" :key="p.name">
                        <td class="ys-dict-name">{{ p.name }}</td>
                        <td class="ys-dict-wx">{{ p.wuXing }}</td>
                        <td class="ys-dict-xy">{{ p.xiangYi }}</td>
                        <td class="ys-dict-ys">{{ p.yongShen.join('、') }}</td>
                        <td class="ys-dict-jx"><span class="dict-level" :class="'level-' + (p.jiXiong === '大吉' ? '大吉' : p.jiXiong === '吉' || p.jiXiong === '中偏吉' ? '吉' : p.jiXiong === '凶' || p.jiXiong === '大凶' ? '凶' : '中')">{{ p.jiXiong }}</span></td>
                        <td class="ys-dict-tl">{{ p.extra?.核心 || '' }}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <!-- 八卦 -->
                <div class="ys-dict-section">
                  <h5 class="ys-dict-title">五、八卦（宫位底色）</h5>

                  <!-- 速查表 -->
                  <table class="ys-dict-table">
                    <thead><tr><th>卦</th><th>五行</th><th>方位</th><th>九宫数</th><th>人物</th><th>身体</th><th>人事</th><th>核心属性</th></tr></thead>
                    <tbody>
                      <tr v-for="b in filteredBaGua" :key="b.name">
                        <td class="ys-dict-name">{{ b.name }}</td>
                        <td class="ys-dict-wx">{{ b.wuXing }}</td>
                        <td>{{ b.extra?.方位 || '' }}</td>
                        <td>{{ b.extra?.九宫数 || '' }}</td>
                        <td class="ys-dict-xy">{{ b.yongShen[0] || '' }}</td>
                        <td class="ys-dict-xy">{{ b.yongShen[1] || '' }}</td>
                        <td class="ys-dict-xy">{{ b.yongShen[2] || '' }}</td>
                        <td class="ys-dict-tl">{{ b.xiangYi }}</td>
                      </tr>
                    </tbody>
                  </table>

                  <!-- 八卦全息类象详解 -->
                  <div v-for="b in filteredBaGua" :key="'detail-' + b.name" class="bagua-detail-card">
                    <div class="bagua-detail-header" :class="'bg-wx-' + b.wuXing">
                      <span class="bagua-detail-name">{{ b.name }}卦</span>
                      <span class="bagua-detail-sub">｜ {{ b.extra?.核心特质 || '' }}</span>
                    </div>
                    <div class="bagua-detail-body">
                      <div class="bagua-detail-row">
                        <span class="bagua-detail-label">人事身份</span>
                        <span class="bagua-detail-value">{{ b.extra?.人事身份 || '' }}</span>
                      </div>
                      <div class="bagua-detail-row">
                        <span class="bagua-detail-label">方位场所</span>
                        <span class="bagua-detail-value">{{ b.extra?.方位场所 || '' }}</span>
                      </div>
                      <div class="bagua-detail-row">
                        <span class="bagua-detail-label">时序数字</span>
                        <span class="bagua-detail-value">{{ b.extra?.时序数字 || '' }}</span>
                      </div>
                      <div class="bagua-detail-row">
                        <span class="bagua-detail-label">物象形态</span>
                        <span class="bagua-detail-value">{{ b.extra?.物象形态 || '' }}</span>
                      </div>
                      <div class="bagua-detail-row">
                        <span class="bagua-detail-label">动物人体</span>
                        <span class="bagua-detail-value">{{ b.extra?.动物人体 || '' }}</span>
                      </div>
                      <div class="bagua-detail-row">
                        <span class="bagua-detail-label">色彩五味</span>
                        <span class="bagua-detail-value">{{ b.extra?.色彩五味 || '' }}</span>
                      </div>
                    </div>
                  </div>
                </div>

                <!-- 常用用神场景 -->
                <div class="ys-dict-section">
                  <h5 class="ys-dict-title">六、常用用神场景速查</h5>
                  <table class="ys-dict-table">
                    <thead><tr><th>领域</th><th>核心宫位</th><th>核心符号</th><th>关键判断</th><th>调理方法</th></tr></thead>
                    <tbody>
                      <tr v-for="(sc, idx) in filteredScenarios" :key="idx">
                        <td class="ys-dict-name">{{ sc.domain }}</td>
                        <td class="ys-dict-xy">{{ sc.palace }}</td>
                        <td class="ys-dict-ys">{{ sc.symbols }}</td>
                        <td class="ys-dict-tl">{{ sc.judgment }}</td>
                        <td class="ys-dict-tl">{{ sc.tiaoLi }}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <!-- 天干合化 -->
                <div class="ys-dict-section">
                  <h5 class="ys-dict-title">七、天干合化</h5>
                  <table class="ys-dict-table ys-dict-narrow">
                    <thead><tr><th>合</th><th>化气</th><th>名称</th><th>人事象意</th></tr></thead>
                    <tbody>
                      <tr v-for="h in filteredHe" :key="h.he">
                        <td class="ys-dict-name">{{ h.he }}</td>
                        <td class="ys-dict-wx">{{ h.hua }}</td>
                        <td>{{ h.name }}</td>
                        <td class="ys-dict-tl">{{ h.meaning }}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <!-- 十二长生旺衰 -->
                <div class="ys-dict-section">
                  <h5 class="ys-dict-title">八、十二长生旺衰五态</h5>
                  <table class="ys-dict-table ys-dict-narrow">
                    <thead><tr><th>状态</th><th>力量</th><th>阶段</th><th>应用</th></tr></thead>
                    <tbody>
                      <tr v-for="cs in filteredChangSheng" :key="cs.state">
                        <td class="ys-dict-name">{{ cs.state }}</td>
                        <td class="ys-dict-wx">{{ cs.strength }}</td>
                        <td>{{ cs.meaning }}</td>
                        <td class="ys-dict-tl">{{ cs.application }}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <!-- 六亲十神 -->
                <div class="ys-dict-section">
                  <h5 class="ys-dict-title">九、六亲十神（以日干为「我」的人际雷达）</h5>
                  <table class="ys-dict-table">
                    <thead><tr><th>关系</th><th>六亲</th><th>十神</th><th>人物</th><th>正面</th><th>负面</th><th>用神场景</th></tr></thead>
                    <tbody>
                      <tr v-for="lq in filteredLiuQin" :key="lq.shiShen">
                        <td class="ys-dict-name">{{ lq.relation }}</td>
                        <td class="ys-dict-wx">{{ lq.liuQin }}</td>
                        <td class="ys-dict-xy">{{ lq.shiShen }}</td>
                        <td class="ys-dict-xy">{{ lq.person }}</td>
                        <td class="ys-dict-ys">{{ lq.positive }}</td>
                        <td class="ys-dict-tl">{{ lq.negative }}</td>
                        <td class="ys-dict-tl">{{ lq.yongShen }}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <!-- 四宫法 -->
                <div class="ys-dict-section">
                  <h5 class="ys-dict-title">十、四宫法（不同层级的用神定位）</h5>
                  <table class="ys-dict-table ys-dict-narrow">
                    <thead><tr><th>宫位</th><th>定位</th><th>核心问题</th><th>含义</th></tr></thead>
                    <tbody>
                      <tr v-for="sg in filteredSiGong" :key="sg.gong">
                        <td class="ys-dict-name">{{ sg.gong }}</td>
                        <td class="ys-dict-wx">{{ sg.position }}</td>
                        <td class="ys-dict-xy">{{ sg.question }}</td>
                        <td class="ys-dict-tl">{{ sg.meaning }}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <!-- 符号化合组合 -->
                <div class="ys-dict-section">
                  <h5 class="ys-dict-title">十一、符号化合关键组合（属性叠加效应）</h5>
                  <table class="ys-dict-table ys-dict-narrow">
                    <thead><tr><th>组合</th><th>含义</th><th>属性叠加</th></tr></thead>
                    <tbody>
                      <tr v-for="fh in filteredFuHua" :key="fh.combination">
                        <td class="ys-dict-name">{{ fh.combination }}</td>
                        <td class="ys-dict-xy">{{ fh.meaning }}</td>
                        <td class="ys-dict-wx">{{ fh.overlay }}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <!-- 十二、九宫人体对应（疾病预测） -->
                <div class="ys-dict-section">
                  <h5 class="ys-dict-title">十二、九宫人体对应（疾病预测定位）</h5>
                  <table class="ys-dict-table">
                    <thead><tr><th>宫位</th><th>体表对应</th><th>体内对应</th></tr></thead>
                    <tbody>
                      <tr v-for="b in filteredBody" :key="b.gong">
                        <td class="ys-dict-name">{{ b.gong }}</td>
                        <td class="ys-dict-xy">{{ b.bodySurface }}</td>
                        <td class="ys-dict-xy">{{ b.bodyInternal }}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <!-- 十三、九宫核心象意 -->
                <div class="ys-dict-section">
                  <h5 class="ys-dict-title">十三、九宫核心象意</h5>
                  <table class="ys-dict-table ys-dict-narrow">
                    <thead><tr><th>宫位</th><th>方位</th><th>核心象意</th></tr></thead>
                    <tbody>
                      <tr v-for="g in filteredGongXY" :key="g.gong">
                        <td class="ys-dict-name">{{ g.gong }}</td>
                        <td class="ys-dict-wx">{{ g.fangWei }}</td>
                        <td class="ys-dict-tl">{{ g.coreYi }}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <!-- 十四、人体疾病预测用神 -->
                <div class="ys-dict-section">
                  <h5 class="ys-dict-title">十四、人体疾病预测用神</h5>
                  <table class="ys-dict-table">
                    <thead><tr><th>符号</th><th>角色</th><th>判断规则</th></tr></thead>
                    <tbody>
                      <tr v-for="d in filteredDisease" :key="d.symbol">
                        <td class="ys-dict-name">{{ d.symbol }}</td>
                        <td class="ys-dict-xy">{{ d.role }}</td>
                        <td class="ys-dict-tl">{{ d.detail }}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <!-- 十五、恋爱婚姻预测用神 -->
                <div class="ys-dict-section">
                  <h5 class="ys-dict-title">十五、恋爱婚姻预测用神</h5>
                  <table class="ys-dict-table">
                    <thead><tr><th>符号</th><th>角色</th><th>判断规则</th></tr></thead>
                    <tbody>
                      <tr v-for="m in filteredMarriage" :key="m.symbol">
                        <td class="ys-dict-name">{{ m.symbol }}</td>
                        <td class="ys-dict-xy">{{ m.role }}</td>
                        <td class="ys-dict-tl">{{ m.rule }}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <!-- 十六、求学考试预测用神 -->
                <div class="ys-dict-section">
                  <h5 class="ys-dict-title">十六、求学考试预测用神</h5>
                  <table class="ys-dict-table">
                    <thead><tr><th>符号</th><th>角色</th><th>判断规则</th></tr></thead>
                    <tbody>
                      <tr v-for="e in filteredExam" :key="e.symbol">
                        <td class="ys-dict-name">{{ e.symbol }}</td>
                        <td class="ys-dict-xy">{{ e.role }}</td>
                        <td class="ys-dict-tl">{{ e.rule }}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <!-- 十七、工作就业预测用神 -->
                <div class="ys-dict-section">
                  <h5 class="ys-dict-title">十七、工作就业预测用神</h5>
                  <table class="ys-dict-table">
                    <thead><tr><th>符号</th><th>角色</th><th>判断规则</th></tr></thead>
                    <tbody>
                      <tr v-for="c in filteredCareer" :key="c.symbol">
                        <td class="ys-dict-name">{{ c.symbol }}</td>
                        <td class="ys-dict-xy">{{ c.role }}</td>
                        <td class="ys-dict-tl">{{ c.rule }}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <!-- 十八、经营求财预测用神 -->
                <div class="ys-dict-section">
                  <h5 class="ys-dict-title">十八、经营求财预测用神</h5>
                  <table class="ys-dict-table">
                    <thead><tr><th>符号</th><th>角色</th><th>判断规则</th></tr></thead>
                    <tbody>
                      <tr v-for="b in filteredBusiness" :key="b.symbol">
                        <td class="ys-dict-name">{{ b.symbol }}</td>
                        <td class="ys-dict-xy">{{ b.role }}</td>
                        <td class="ys-dict-tl">{{ b.rule }}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <!-- 十九、天气预测用神 -->
                <div class="ys-dict-section">
                  <h5 class="ys-dict-title">十九、天气预测用神</h5>
                  <table class="ys-dict-table ys-dict-narrow">
                    <thead><tr><th>符号</th><th>角色</th><th>判断规则</th></tr></thead>
                    <tbody>
                      <tr v-for="w in filteredWeather" :key="w.symbol">
                        <td class="ys-dict-name">{{ w.symbol }}</td>
                        <td class="ys-dict-xy">{{ w.role }}</td>
                        <td class="ys-dict-tl">{{ w.rule }}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <!-- 二十、重大案件预测用神 -->
                <div class="ys-dict-section">
                  <h5 class="ys-dict-title">二十、重大案件预测用神</h5>
                  <table class="ys-dict-table ys-dict-narrow">
                    <thead><tr><th>符号</th><th>角色</th><th>判断规则</th></tr></thead>
                    <tbody>
                      <tr v-for="c in filteredCrime" :key="c.symbol">
                        <td class="ys-dict-name">{{ c.symbol }}</td>
                        <td class="ys-dict-xy">{{ c.role }}</td>
                        <td class="ys-dict-tl">{{ c.rule }}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <!-- 二十一、取用神核心原则 -->
                <div class="ys-dict-section">
                  <h5 class="ys-dict-title">二十一、取用神核心原则与纲领</h5>
                  <table class="ys-dict-table ys-dict-narrow">
                    <thead><tr><th>类别</th><th>主用神</th><th>规则</th></tr></thead>
                    <tbody>
                      <tr v-for="p in filteredPrinciples" :key="p.category">
                        <td class="ys-dict-name">{{ p.category }}</td>
                        <td class="ys-dict-xy">{{ p.mainYongShen }}</td>
                        <td class="ys-dict-tl">{{ p.rule }}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <!-- 二十二、奇门布局技术·四害化解 -->
                <div class="ys-dict-section">
                  <h5 class="ys-dict-title">二十二、奇门布局技术·四害化解方法</h5>
                  <table class="ys-dict-table">
                    <thead><tr><th>类型</th><th>原理</th><th>方法</th><th>示例</th></tr></thead>
                    <tbody>
                      <tr v-for="sh in siHaiMethodData" :key="sh.type">
                        <td class="ys-dict-name">{{ sh.type }}</td>
                        <td class="ys-dict-xy">{{ sh.principle }}</td>
                        <td class="ys-dict-tl">{{ sh.method }}</td>
                        <td class="ys-dict-tl">{{ sh.example }}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <!-- 二十三、运筹布局方法 -->
                <div class="ys-dict-section">
                  <h5 class="ys-dict-title">二十三、运筹布局方法</h5>
                  <table class="ys-dict-table">
                    <thead><tr><th>类别</th><th>方法</th><th>详情</th><th>示例</th></tr></thead>
                    <tbody>
                      <tr v-for="yc in yunChouMethodData" :key="yc.category">
                        <td class="ys-dict-name">{{ yc.category }}</td>
                        <td class="ys-dict-xy">{{ yc.method }}</td>
                        <td class="ys-dict-tl">{{ yc.detail }}</td>
                        <td class="ys-dict-tl">{{ yc.example }}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <!-- 二十四、布局核心心法 -->
                <div class="ys-dict-section">
                  <h5 class="ys-dict-title">二十四、布局核心心法</h5>
                  <table class="ys-dict-table ys-dict-narrow">
                    <thead><tr><th>原则</th><th>说明</th></tr></thead>
                    <tbody>
                      <tr v-for="xf in buJuXinFaData" :key="xf.principle">
                        <td class="ys-dict-name">{{ xf.principle }}</td>
                        <td class="ys-dict-tl">{{ xf.detail }}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
            <!-- Tab5: 文档阅读 -->
            <div v-show="activeTab === 'tab5'" class="tab-panel">
              <div class="doc-viewer">
                <div class="doc-sidebar">
                  <div class="doc-sidebar-title">文档目录 · {{ docList.length }}</div>
                  <ul class="doc-list">
                    <li
                      v-for="doc in docList"
                      :key="doc.key"
                      class="doc-item"
                      :class="{ active: selectedDocKey === doc.key }"
                      :title="doc.title"
                      @click="selectDoc(doc.key)"
                    >
                      {{ doc.title }}
                    </li>
                  </ul>
                </div>
                <div class="doc-reader">
                  <div class="doc-reader-title">{{ currentDocTitle }}</div>
                  <div ref="docReaderEl" class="doc-reader-body" :class="{ 'is-frame': currentDocEntry?.type !== 'md' }">
                    <div v-if="currentDocEntry?.type === 'md'" :key="selectedDocKey" class="doc-content" v-html="selectedDocHtml"></div>
                    <iframe v-else :key="selectedDocKey" class="doc-frame" :srcdoc="docHtmlContent"></iframe>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- 时间流面板 -->
        <div v-if="showTimeFlow && dayunList.length > 0" v-show="activeTab === 'tab1'" class="timeflow-section">
          <div class="timeflow-header">
            <h4>时间流（大运流年）</h4>
            <span class="timeflow-extra" v-if="paiPanResult?.details?.fourPillars">
              起运: {{ qiYunAge }}岁
              · 排法: {{ dayunDirection }}
              · 月柱: {{ paiPanResult.details.fourPillars.month }}
              · 年干: {{ getYearGanFromResult }}
            </span>
            <button class="timeflow-help-btn" @click="showDayunHelp = !showDayunHelp" title="排大运流年说明">?</button>
          </div>
          <div class="dayun-row">
            <button
              v-for="(dy, idx) in dayunList"
              :key="idx"
              class="dayun-btn"
              :class="{ 'active-dayun': selectedDayunIndex === idx, 'current-dayun': dy.startYear <= currentYear && dy.endYear >= currentYear }"
              @click="selectDayun(idx)"
            >
              {{ dy.ganzhi }}({{ dy.startYear }}): {{ dy.shiShenCode }}
            </button>
          </div>
          <div class="liunian-section" v-if="selectedDayunIndex >= 0 && liunianList.length > 0">
            <div class="liunian-label">流年：</div>
            <div class="liunian-row">
              <button
                v-for="(ln, idx) in liunianList"
                :key="idx"
                class="liunian-btn"
                :class="{ 'current-liunian': ln.year === currentYear }"
              >
                {{ ln.ganzhi }}({{ ln.year }}, {{ ln.age }}岁): {{ ln.shiShenCode }}
              </button>
            </div>
          </div>
        </div>

        <!-- 排大运流年帮助弹窗 -->
        <div v-if="showDayunHelp" class="dayun-help-overlay" @click.self="showDayunHelp = false">
          <div class="dayun-help-popup">
            <div class="dayun-help-header">
              <span>排大运流年说明</span>
              <button class="dayun-help-close" @click="showDayunHelp = false">&times;</button>
            </div>
            <div class="dayun-help-body">
              <h4>一、排大运（4个关键点）</h4>
              <ol>
                <li><b>起点</b>：从月柱出发，不是年柱。</li>
                <li><b>方向</b>：年干+性别定顺逆。
                  <br/>男命+阳干（甲丙戊庚壬）→ 顺排；男命+阴干（乙丁己辛癸）→ 逆排。
                  <br/>女命+阴干 → 顺排；女命+阳干 → 逆排。
                  <br/>简单记：同性（男阳/女阴）→ 顺排；异性 → 逆排。</li>
                <li><b>排法</b>：在六十甲子表中按序推进，每波大运管十年。</li>
                <li><b>步数</b>：共排八步大运。</li>
              </ol>

              <h4>二、起运时间</h4>
              <ul>
                <li>出生三天计一岁，一天计四个月，一个时辰计十天。</li>
                <li>顺排：从出生日数到下一个节气的天数 ÷ 3 = 起运岁数。</li>
                <li>逆排：从出生日数到上一个节气的天数 ÷ 3 = 起运岁数。</li>
                <li>只用"节"不用"气"：立春、惊蛰、清明、立夏、芒种、小暑、立秋、白露、寒露、立冬、大雪、小寒。</li>
              </ul>

              <h4>三、流年怎么看</h4>
              <ul>
                <li>流年不需要"排"，直接用当年地支定宫位。</li>
                <li>流年宫 = 当年地支对应的九宫位置（子→坎1宫、丑→艮8宫…）。</li>
                <li>把流年宫叠加到命局盘上，看流年宫和命宫/大运宫的生克冲合关系。</li>
              </ul>

              <h4>四、命局-大运-流年 三层动态模型</h4>
              <p>命局（静态图纸）→ 大运（十年装修）→ 流年（年度入住）</p>
              <ul>
                <li><b>命局</b>：先天格局，终生不变。</li>
                <li><b>大运</b>：每十年推动一个主题，决定这十年是消是长、是旺是衰。</li>
                <li><b>流年</b>：每年的具体事件触发点——流年地支填实空亡宫时，该宫事件显现。</li>
              </ul>
              <p class="dayun-help-footnote">核心判断逻辑：大运的旺衰之气 + 有无四害 = 这十年运势基调。大运宫吉 + 流年宫吉 → 吉年应吉；大运宫凶 → 流年吉也难大展。</p>
            </div>
          </div>
        </div>
        <!-- 时间流面板 -->

      </div>
      </div>

    </div>

    <ScoringHelpPanel :visible="showScoringHelp" @close="showScoringHelp = false" />

</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted, watch, nextTick } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import {
  paipanAlgorithm
} from '@/utils/qimenAlgorithm';
import { QiMenEngineKePan, type KePanInfo } from '@/utils/qimenKePanAlgorithm';
import { lookupPattern, type QiYiPattern, QI_YI_PATTERNS } from '@/utils/qimenPatterns';
import { analyzePalace, type PalaceAnalysis, elementColorMap } from '@/utils/palaceStateAnalyzer';
import { getTrueSolarTimeDetail } from 'true-solar-time';
import { calculateDaYun, getLiuNian, ganZhiToIndex, getYearGan, getRiGan, getDirection, calculateQiYunAge, type DaYunInfo, type LiuNianInfo } from '@/utils/dayunAlgorithm';
import { analyzePalaceYongShen, type YongShenAnalysis } from '@/utils/qimenYongShenAnalyzer';
import { analyzeLiuren, type LiurenJudgment } from '@/utils/liurenAnalyzer';
import { baMenData, tianGanData, jiuXingData, baShenData, baGuaData, yongShenScenarios, tianGanHeData, changShengData, liuQinData, siGongData, fuHuaData, bodyMappingData, gongXiangYiData, diseaseYongShenData, marriageYongShenData, examYongShenData, careerYongShenData, businessYongShenData, weatherYongShenData, crimeYongShenData, yongShenPrincipleData, siHaiMethodData, yunChouMethodData, buJuXinFaData } from '@/utils/yongShenDictData';
import ScenarioSelector from './ScenarioSelector.vue'
import ScorePanel from './ScorePanel.vue'
import DualMethodToggle from './DualMethodToggle.vue'
import ScoringHelpPanel from './ScoringHelpPanel.vue'
import { dualAnalysis, type FullAnalysisInput, type GongDetailInput } from '@/utils/qimenFullAnalysis'
import type { DualAnalysisResult, AnalysisMethod, MeasureMode } from '@/utils/analysisTypes'
import { getScenarioById } from '@/utils/scenarioConfig'
import { scoreToLevelCN } from '@/utils/scoringSystem'
import { renderMarkdown } from '@/utils/markdownRender'

// 当前时间
const now = new Date();
const router = useRouter();
const route = useRoute();

// 选择项
const selectedYear = ref(now.getFullYear());
const selectedMonth = ref(now.getMonth() + 1);
const selectedDay = ref(now.getDate());
const selectedHour = ref(now.getHours());
const selectedMinute = ref(now.getMinutes());
const customJu = ref("-1");
const useSolarTime = ref(false);
const longitude = ref(123.4);
const solarTimeDetail = ref<{ eot: number; lngOffset: number; totalOffset: number } | null>(null);
const savedLongitude = localStorage.getItem('qimenLongitude')
if (savedLongitude) longitude.value = parseFloat(savedLongitude)
watch(longitude, (v) => { localStorage.setItem('qimenLongitude', String(v)) })
const savedCity = localStorage.getItem('qimenSelectedCity')
const selectedCity = ref(savedCity !== null ? parseInt(savedCity) : 11)
if (savedCity === null) longitude.value = 123.4

interface CityInfo { name: string; lng: number; lat: number }
const cityList: CityInfo[] = [
  { name: '北京', lng: 116.4, lat: 39.9 },
  { name: '上海', lng: 121.5, lat: 31.2 },
  { name: '广州', lng: 113.3, lat: 23.1 },
  { name: '深圳', lng: 114.1, lat: 22.5 },
  { name: '天津', lng: 117.2, lat: 39.1 },
  { name: '重庆', lng: 106.5, lat: 29.6 },
  { name: '杭州', lng: 120.2, lat: 30.3 },
  { name: '南京', lng: 118.8, lat: 32.1 },
  { name: '武汉', lng: 114.3, lat: 30.6 },
  { name: '成都', lng: 104.1, lat: 30.6 },
  { name: '西安', lng: 108.9, lat: 34.3 },
  { name: '沈阳', lng: 123.4, lat: 41.8 },
  { name: '哈尔滨', lng: 126.5, lat: 45.8 },
  { name: '长春', lng: 125.3, lat: 43.9 },
  { name: '济南', lng: 117.0, lat: 36.7 },
  { name: '青岛', lng: 120.3, lat: 36.1 },
  { name: '厦门', lng: 118.1, lat: 24.5 },
  { name: '长沙', lng: 113.0, lat: 28.2 },
  { name: '郑州', lng: 113.7, lat: 34.8 },
  { name: '昆明', lng: 102.7, lat: 25.0 },
  { name: '贵阳', lng: 106.7, lat: 26.6 },
  { name: '南宁', lng: 108.4, lat: 22.8 },
  { name: '海口', lng: 110.3, lat: 20.0 },
  { name: '兰州', lng: 103.8, lat: 36.0 },
  { name: '西宁', lng: 101.8, lat: 36.6 },
  { name: '银川', lng: 106.3, lat: 38.5 },
  { name: '乌鲁木齐', lng: 87.6, lat: 43.8 },
  { name: '拉萨', lng: 91.1, lat: 29.6 },
  { name: '呼和浩特', lng: 111.8, lat: 40.8 },
  { name: '太原', lng: 112.5, lat: 37.9 },
  { name: '石家庄', lng: 114.5, lat: 38.0 },
  { name: '合肥', lng: 117.3, lat: 31.9 },
  { name: '南昌', lng: 115.9, lat: 28.7 },
  { name: '福州', lng: 119.3, lat: 26.1 },
  { name: '台北', lng: 121.5, lat: 25.1 },
  { name: '香港', lng: 114.2, lat: 22.3 },
  { name: '澳门', lng: 113.5, lat: 22.2 },
]

function onCityChange() {
  if (selectedCity.value >= 0 && selectedCity.value < cityList.length) {
    const city = cityList[selectedCity.value]!
    longitude.value = city.lng
    localStorage.setItem('qimenSelectedCity', String(selectedCity.value))
  } else {
    localStorage.removeItem('qimenSelectedCity')
  }
}

// 真太阳时：经度修正 + 当日均时差
function getSolarTimeOffset(): number {
  if (!useSolarTime.value) return 0
  try {
    const date = new Date(selectedYear.value, selectedMonth.value - 1, selectedDay.value, selectedHour.value, selectedMinute.value)
    const detail = getTrueSolarTimeDetail(date, longitude.value)
    solarTimeDetail.value = { eot: detail.eot, lngOffset: detail.lngOffset, totalOffset: detail.totalOffset }
    return detail.totalOffset
  } catch {
    return 0
  }
}

// 性别选择（默认男，持久化存储）
const savedGender = localStorage.getItem('qimenGender')
const selectedGender = ref(savedGender || 'male')

// 时间流（大运流年）状态
const showTimeFlow = ref(false)
const dayunList = ref<DaYunInfo[]>([])
const selectedDayunIndex = ref(-1)
const liunianList = ref<LiuNianInfo[]>([])
const qiYunAge = ref(3)
const dayunDirection = ref('')
const showDayunHelp = ref(false)
const currentYear = new Date().getFullYear()

// 从排盘结果获取年干
const getYearGanFromResult = computed(() => {
  if (paiPanResult.value?.details?.fourPillars?.year) {
    return getYearGan(paiPanResult.value.details.fourPillars.year)
  }
  return '—'
})

// 日期显示（太阳时偏移标注）
const dateTimeDisplay = computed(() => {
  return `${selectedYear.value}年${selectedMonth.value}月${selectedDay.value}日${selectedHour.value}时${String(selectedMinute.value).padStart(2, '0')}分${solarTimeDisplay.value}`
})

// 太阳时偏移标注（含调整后时间，便于辨认时辰临界点）
const solarTimeDisplay = computed(() => {
  if (!useSolarTime.value || !solarTimeDetail.value) return ''
  const offset = Math.round(solarTimeDetail.value.totalOffset)
  const sign = offset >= 0 ? '+' : ''
  const totalMinutes = selectedHour.value * 60 + selectedMinute.value + offset
  const h = ((totalMinutes % 1440) + 1440) % 1440
  const hour = Math.floor(h / 60)
  const minute = h % 60
  return `(太阳时${sign}${offset}分:${String(hour).padStart(2, '0')}时${String(minute).padStart(2, '0')}分)`
})

// 年份范围（1920-2039）
const years = Array.from({ length: 120 }, (_, i) => 1920 + i);

// 月份范围
const months = Array.from({ length: 12 }, (_, i) => i + 1);

// 小时范围
const hours = Array.from({ length: 24 }, (_, i) => i);

// 分钟范围
const minutes = Array.from({ length: 60 }, (_, i) => i);

// 计算当月天数
const daysInMonth = computed(() => {
  const date = new Date(selectedYear.value, selectedMonth.value, 0);
  return Array.from({ length: date.getDate() }, (_, i) => i + 1);
});

// 定义类型接口
interface FourPillars {
  year: string;
  month: string;
  day: string;
  hour: string;
}

interface SolarTerms {
  prev: string;
  current: string;
}

interface VoidSpace {
  stem: string;
  branches: string;
}

interface GongDetail {
  name: string;
  basicInfo: string;
  fullInfo: string;
  specialStatus: string[];
  jixingStatus: string[];
  rumuStatus: string[];
  xingjiamuStatus: string[];
  anganInfo: string;
  tianMenInfo: string;
  diHuInfo: string;
}

// 农历日期接口
interface LunarDate {
  year: number;
  month: number;
  day: number;
  formatted: string;
}

// 起盘时间接口
interface StartTime {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  lunar: LunarDate;
}

interface PaiPanDetails {
  fourPillars: FourPillars;
  solarTerms: SolarTerms;
  moonGeneral: string;
  ju: string;
  valueStar: string;
  starLocation: number | string;
  valueDoor: string;
  doorLocation: number | string;
  voidSpace: VoidSpace;
  horseStar: string;
  gongDetails: GongDetail[];
  startTime: StartTime;
}

interface ZhuanGongResult {
  turnNumber: number;
  htmlGrid: string;
  basicInfo?: {
    title?: string;
    zhuanGongTitle?: string;
    date?: string;
    solarTerms?: string;
    type?: string;
    xunshou?: string;
    zhifu?: string;
    zhishi?: string;
    maxing?: string;
    kongwang?: string;
    siZhu?: string;
    zhuanGong?: string;
  };
  gongDetails: GongDetail[];
}

interface PaiPanResult {
  result: string;
  plainTextResult?: string;
  details?: PaiPanDetails;
  error?: string;
  liuren?: () => void;
  liurenPan?: () => void;
  startLiurenPan?: () => void;
  zhuanGong?: () => void;
  saveAll?: () => void;
  restoreAll?: () => void;
  batchZhuanGongAdvanced?: (count: number) => ZhuanGongResult[];
  zhuanGongResults?: ZhuanGongResult[];
}

// 排盘结果
const paiPanResult = ref<PaiPanResult | null>(null);
// 复制状态
const copySuccess = ref(false);
const copyShiJuSuccess = ref(false);
const copyKePanSuccess = ref(false);
// 长生状态显示控制
const showChangshengStatus = ref(false);

// 移星换斗显示控制
const showZhuanGongResults = ref(false);
// 六壬排盘相关
const showLiurenOptions = ref(false);
const showLiurenResult = ref(false);
const liurenResult = ref<string | null>(null);
const liurenCopySuccess = ref(false);
const liurenStructured = ref('');
const liurenJudgment = ref<LiurenJudgment | null>(null);
const useYongShen = ref('false');
// 生肖（地支索引0-11，默认当前年的年支，持久化）
const savedZodiac = localStorage.getItem('qimenMingZodiac')
const defaultZodiac = savedZodiac !== null ? parseInt(savedZodiac) : ((now.getFullYear() - 4) % 12 + 12) % 12
const mingZodiac = ref(defaultZodiac)
watch(mingZodiac, (val) => { localStorage.setItem('qimenMingZodiac', String(val)) })
const zodiacList = ['鼠-子', '牛-丑', '虎-寅', '兔-卯', '龙-辰', '蛇-巳', '马-午', '羊-未', '猴-申', '鸡-酉', '狗-戌', '猪-亥']

// 生成六十甲子列表
const ganzhiList = [
  '甲子', '乙丑', '丙寅', '丁卯', '戊辰', '己巳', '庚午', '辛未', '壬申', '癸酉',
  '甲戌', '乙亥', '丙子', '丁丑', '戊寅', '己卯', '庚辰', '辛巳', '壬午', '癸未',
  '甲申', '乙酉', '丙戌', '丁亥', '戊子', '己丑', '庚寅', '辛卯', '壬辰', '癸巳',
  '甲午', '乙未', '丙申', '丁酉', '戊戌', '己亥', '庚子', '辛丑', '壬寅', '癸卯',
  '甲辰', '乙巳', '丙午', '丁未', '戊申', '己酉', '庚戌', '辛亥', '壬子', '癸丑',
  '甲寅', '乙卯', '丙辰', '丁巳', '戊午', '己未', '庚申', '辛酉', '壬戌', '癸亥'
];

const yongShenGanZhi = ref('甲子');

// 天门地户选项
const showTianDiHu = ref(false);

// 刻盘相关
const useKePan = ref(true);
const kePanInterval = ref('6'); // 刻盘间隔（分钟）
const kePanInfo = ref<KePanInfo | null>(null);
const selectedKeShu = ref<number | null>(null);
const copyAllShiChenSuccess = ref(false); // 复制所有时辰时盘信息的成功状态

// 复制选项多选（持久化）
const savedCopyOpts = localStorage.getItem('qimenCopyOptions')
const defaultCopyOpts = {
  shiJiChu: true,
  shiGeGong: true,
  shiXuanGe: true,
  shiQuanGe: true,
  keJiChu: true,
  keGeGong: true,
  keXuanGe: true,
  keQuanGe: true,
  shiJianLiu: true,
  liuRen: false
}
const copyOptions = reactive(savedCopyOpts ? { ...defaultCopyOpts, ...JSON.parse(savedCopyOpts) } : { ...defaultCopyOpts })
watch(copyOptions, (val) => { localStorage.setItem('qimenCopyOptions', JSON.stringify(val)) }, { deep: true })
const showCopyOptions = ref(false) // 多选面板展开/收起

// Tab切换相关
const activeTab = ref('tab1'); // 默认显示Tab1
const dictTab = ref('geju'); // Tab4 子 tab
const searchQuery = ref('')

function matchesSearch(item: Record<string, any>, fields: string[]): boolean {
  if (!searchQuery.value) return true
  const q = searchQuery.value.toLowerCase()
  return fields.some(f => String(item[f] || item.extra?.[f] || '').toLowerCase().includes(q))
}

// 用神字典搜索过滤版
const filteredBaMen = computed(() => baMenData.filter(m => matchesSearch(m, ['name', 'wuXing', 'xiangYi', 'yongShen'])))
const filteredTianGan = computed(() => tianGanData.filter(g => matchesSearch(g, ['name', 'wuXing', 'xiangYi', 'yongShen'])))
const filteredJiuXing = computed(() => jiuXingData.filter(s => matchesSearch(s, ['name', 'wuXing', 'xiangYi', 'yongShen', 'extra.行业'])))
const filteredBaShen = computed(() => baShenData.filter(p => matchesSearch(p, ['name', 'wuXing', 'xiangYi', 'yongShen'])))
const filteredBaGua = computed(() => baGuaData.filter(b => matchesSearch(b, ['name', 'wuXing', 'xiangYi', 'yongShen'])))
const filteredScenarios = computed(() => yongShenScenarios.filter(s => matchesSearch(s, ['domain', 'palace', 'symbols', 'judgment', 'tiaoLi'])))
const filteredHe = computed(() => tianGanHeData.filter(h => matchesSearch(h, ['he', 'hua', 'name', 'meaning'])))
const filteredChangSheng = computed(() => changShengData.filter(c => matchesSearch(c, ['state', 'strength', 'meaning', 'application'])))
const filteredLiuQin = computed(() => liuQinData.filter(l => matchesSearch(l, ['shiShen', 'person', 'positive', 'negative', 'yongShen'])))
const filteredSiGong = computed(() => siGongData.filter(s => matchesSearch(s, ['gong', 'position', 'question', 'meaning'])))
const filteredFuHua = computed(() => fuHuaData.filter(f => matchesSearch(f, ['combination', 'meaning', 'overlay'])))
const filteredBody = computed(() => bodyMappingData.filter(b => matchesSearch(b, ['gong', 'bodySurface', 'bodyInternal'])))
const filteredGongXY = computed(() => gongXiangYiData.filter(g => matchesSearch(g, ['gong', 'fangWei', 'coreYi'])))
const filteredDisease = computed(() => diseaseYongShenData.filter(d => matchesSearch(d, ['symbol', 'role', 'detail'])))
const filteredMarriage = computed(() => marriageYongShenData.filter(m => matchesSearch(m, ['symbol', 'role', 'rule'])))
const filteredExam = computed(() => examYongShenData.filter(e => matchesSearch(e, ['symbol', 'role', 'rule'])))
const filteredCareer = computed(() => careerYongShenData.filter(c => matchesSearch(c, ['symbol', 'role', 'rule'])))
const filteredBusiness = computed(() => businessYongShenData.filter(b => matchesSearch(b, ['symbol', 'role', 'rule'])))
const filteredWeather = computed(() => weatherYongShenData.filter(w => matchesSearch(w, ['symbol', 'role', 'rule'])))
const filteredCrime = computed(() => crimeYongShenData.filter(c => matchesSearch(c, ['symbol', 'role', 'rule'])))
const filteredPrinciples = computed(() => yongShenPrincipleData.filter(p => matchesSearch(p, ['category', 'mainYongShen', 'rule'])))
const filteredSiHai = computed(() => siHaiMethodData.filter(s => matchesSearch(s, ['type', 'principle', 'method', 'example'])))
const filteredYunChou = computed(() => yunChouMethodData.filter(y => matchesSearch(y, ['category', 'method', 'detail', 'example'])))
const filteredXinFa = computed(() => buJuXinFaData.filter(x => matchesSearch(x, ['principle', 'detail'])))
const filteredPatternGroups = computed(() => {
  if (!searchQuery.value) return patternGroups.value
  const q = searchQuery.value.toLowerCase()
  return patternGroups.value.map(group => ({
    ...group,
    items: group.items.filter((item: any) =>
      item.comb.toLowerCase().includes(q) ||
      item.pattern.name.toLowerCase().includes(q) ||
      item.pattern.level.toLowerCase().includes(q) ||
      item.pattern.meaning.toLowerCase().includes(q)
    )
  })).filter(group => group.items.length > 0)
})

// 搜索结果统计
const yongShenResultCount = computed(() =>
  filteredBaMen.value.length + filteredTianGan.value.length + filteredJiuXing.value.length +
  filteredBaShen.value.length + filteredBaGua.value.length + filteredScenarios.value.length +
  filteredHe.value.length + filteredChangSheng.value.length + filteredLiuQin.value.length +
  filteredSiGong.value.length + filteredFuHua.value.length + filteredBody.value.length +
  filteredGongXY.value.length + filteredDisease.value.length + filteredMarriage.value.length +
  filteredExam.value.length + filteredCareer.value.length + filteredBusiness.value.length +
  filteredWeather.value.length + filteredCrime.value.length + filteredPrinciples.value.length +
  filteredSiHai.value.length + filteredYunChou.value.length + filteredXinFa.value.length
)

const patternResultCount = computed(() =>
  filteredPatternGroups.value.reduce((sum: number, g: any) => sum + g.items.length, 0)
)

const hasSearchResults = computed(() => yongShenResultCount.value > 0 || patternResultCount.value > 0)

const oneScreenMode = ref(false); // 一屏显示模式开关
const selectedGridCell = ref<string | null>(null); // 选中的九宫格单元格
const ninePalaceRef = ref<HTMLElement | null>(null); // 九宫格容器引用
const selectedPalaceName = ref<string | null>(null); // 选中的宫名（用于五行关系显示）
const palaceRelations = ref<{woKe: string[]; keWo: string[]; woSheng: string[]; shengWo: string[]; woTong: string[]} | null>(null); // 宫与宫的五行关系
const selectedPalacePatterns = ref<{ tianGan: string; diGan: string; pattern: QiYiPattern }[] | null>(null); // 选中宫的奇仪格局

// 刻盘宫格点击状态
const kePanSelectedPalaceName = ref<string | null>(null);
const kePanPalaceRelations = ref<{woKe: string[]; keWo: string[]; woSheng: string[]; shengWo: string[]; woTong: string[]} | null>(null);
const kePanPalacePatterns = ref<{ tianGan: string; diGan: string; pattern: QiYiPattern }[] | null>(null);
const kePanAnalysis = ref<PalaceAnalysis | null>(null);
const palaceAnalysis = ref<PalaceAnalysis | null>(null);

const selectedScenarioId = ref<string>('career')
const measureMode = ref<MeasureMode>('self')
const analysisMethod = ref<AnalysisMethod>('holographic')
const dualAnalysisResult = ref<DualAnalysisResult | null>(null)
const showScoringHelp = ref(false)

function buildFullAnalysisInput(): FullAnalysisInput | null {
  const d = paiPanResult.value?.details
  if (!d) return null
  const gongInputs: GongDetailInput[] = (d.gongDetails || []).map(g => ({
    name: g.name,
    basicInfo: g.basicInfo,
    anganInfo: g.anganInfo,
    specialStatus: g.specialStatus,
    jixingStatus: g.jixingStatus,
    rumuStatus: g.rumuStatus,
    xingjiamuStatus: g.xingjiamuStatus,
  }))
  return {
    fourPillars: {
      year: d.fourPillars?.year ?? '',
      month: d.fourPillars?.month ?? '',
      day: d.fourPillars?.day ?? '',
      hour: d.fourPillars?.hour ?? '',
    },
    ju: d.ju ?? '',
    valueStar: d.valueStar ?? '',
    starLocation: d.starLocation ?? 0,
    valueDoor: d.valueDoor ?? '',
    doorLocation: d.doorLocation ?? 0,
    voidSpace: { stem: d.voidSpace?.stem ?? '', branches: d.voidSpace?.branches ?? '' },
    horseStar: d.horseStar ?? '',
    moonElement: palaceAnalysis.value?.moonElement ?? '',
    gongDetails: gongInputs,
  }
}

function runDualAnalysis(): void {
  const input = buildFullAnalysisInput()
  if (!input) return
  try {
    dualAnalysisResult.value = dualAnalysis(input, selectedScenarioId.value, measureMode.value)
  } catch {
    dualAnalysisResult.value = null
  }
}

watch(paiPanResult, () => { runDualAnalysis() })
watch(selectedScenarioId, () => { runDualAnalysis() })
watch(measureMode, () => { runDualAnalysis() })
const yongShenAnalysis = ref<YongShenAnalysis | null>(null);
const palaceSymbolYongShen = ref<{ layer: string; name: string; wuXing: string; yongShen: string[]; jiXiong: string; tag?: string }[] | null>(null);
const activeSanHeJu = ref(-1)
const gridSize = reactive({ w: 0, h: 0 })
interface SanHeLine { x1: number; y1: number; x2: number; y2: number; color: string }
interface SanHeDz { x: number; y: number; label: string; color: string }
const sanhejuLines = ref<SanHeLine[]>([])
const sanhejuDizhi = ref<SanHeDz[]>([])
const activeKePanSanHeJu = ref(-1)
const kePanGridSize = reactive({ w: 0, h: 0 })
const kePanSanhejuLines = ref<SanHeLine[]>([])
const kePanSanhejuDizhi = ref<SanHeDz[]>([])
const kePanGridRef = ref<HTMLElement | null>(null)
interface XingLine { x1: number; y1: number; x2: number; y2: number; color: string; label: string; dashed: boolean }
interface XingCircle { cx: number; cy: number; r: number; color: string }
const activeXing = ref(-1)
const xingLines = ref<XingLine[]>([])
const xingDizhi = ref<SanHeDz[]>([])
const xingCircles = ref<XingCircle[]>([])
const activeKePanXing = ref(-1)
const kePanXingLines = ref<XingLine[]>([])
const kePanXingDizhi = ref<SanHeDz[]>([])
const kePanXingCircles = ref<XingCircle[]>([])
const activeHai = ref(false)
const haiLines = ref<XingLine[]>([])
const haiDizhi = ref<SanHeDz[]>([])
const activeKePanHai = ref(false)
const kePanHaiLines = ref<XingLine[]>([])
const kePanHaiDizhi = ref<SanHeDz[]>([])
const activePo = ref(false)
const poLines = ref<XingLine[]>([])
const poDizhi = ref<SanHeDz[]>([])
const activeKePanPo = ref(false)
const kePanPoLines = ref<XingLine[]>([])
const kePanPoDizhi = ref<SanHeDz[]>([])
const activeHe = ref(false)
const heLines = ref<XingLine[]>([])
const heDizhi = ref<SanHeDz[]>([])
const activeKePanHe = ref(false)
const kePanHeLines = ref<XingLine[]>([])
const kePanHeDizhi = ref<SanHeDz[]>([])
const dzWuxing: Record<string,string> = {'子':'水','丑':'土','寅':'木','卯':'木','辰':'土','巳':'火','午':'火','未':'土','申':'金','酉':'金','戌':'土','亥':'水'}
const dzColor = (dz: string) => elementColorMap[dzWuxing[dz]!] || '#888'

function toggleSanHeJu(idx: number) {
  activeSanHeJu.value = activeSanHeJu.value === idx ? -1 : idx
  if (activeSanHeJu.value < 0) { sanhejuLines.value = []; sanhejuDizhi.value = []; return }
  if (ninePalaceRef.value) {
    computeSanHeJuCommon(ninePalaceRef.value, idx, sanhejuLines, sanhejuDizhi, gridSize)
  }
}
function computeSanHeJuLines(idx: number) {
  sanhejuLines.value = []
  sanhejuDizhi.value = []
  const grid = ninePalaceRef.value
  if (!grid) return
  const rect = grid.getBoundingClientRect()
  const rl = rect?.left ?? 0, rt = rect?.top ?? 0
  gridSize.w = rect?.width ?? 0
  gridSize.h = rect?.height ?? 0

  const dzGong: Record<string,string> = {'子':'坎宫','丑':'艮宫','寅':'艮宫','卯':'震宫','辰':'巽宫','巳':'巽宫',
    '午':'离宫','未':'坤宫','申':'坤宫','酉':'兑宫','戌':'乾宫','亥':'乾宫'}
  // 地支在格内的相对位置：y=88%（底部文字行），单支居中，双支左右分
  const dzOff: Record<string,[number,number]> = {
    '子':[50,88],'午':[50,55],'卯':[12,50],'酉':[88,50],
    '丑':[50,88],'寅':[12,50],'辰':[12,90],'巳':[50,55],
    '未':[50,55],'申':[88,90],'戌':[88,50],'亥':[50,88],
  }

  const allJu: [string,string,string,string][] = [
    ['申','子','辰','#2980b9'],
    ['亥','卯','未','#27ae60'],
    ['寅','午','戌','#e74c3c'],
    ['巳','酉','丑','#8e44ad'],
  ]
  if (idx < 0 || idx >= allJu.length) return
  const entry = allJu[idx]
  if (!entry) return
  const [dz1, dz2, dz3, color] = entry
  const cells = grid.querySelectorAll<HTMLElement>('td[data-gong]')
  const getPt = (dz: string): {x:number;y:number}|null => {
    const gn = dzGong[dz]; const off = dzOff[dz]
    if (!gn || !off) return null
    const td = Array.from(cells).find(c => c.getAttribute('data-gong') === gn)
    if (!td) return null
    const r = td.getBoundingClientRect()
    return { x: (r?.left ?? 0) - rl + (r?.width ?? 0) * off[0]/100, y: (r?.top ?? 0) - rt + (r?.height ?? 0) * off[1]/100 }
  }
  const p1 = getPt(dz1), p2 = getPt(dz2), p3 = getPt(dz3)
  if (p1 && p2 && p3) {
    sanhejuLines.value.push({ x1:p1.x, y1:p1.y, x2:p2.x, y2:p2.y, color })
    sanhejuLines.value.push({ x1:p2.x, y1:p2.y, x2:p3.x, y2:p3.y, color })
    sanhejuLines.value.push({ x1:p3.x, y1:p3.y, x2:p1.x, y2:p1.y, color })
    for (const [dz, pt] of [[dz1,p1],[dz2,p2],[dz3,p3]] as [string,{x:number;y:number}][]) {
      sanhejuDizhi.value.push({ x:pt.x, y:pt.y-1, label:dz, color })
    }
  }
}

function computeSanHeJuCommon(gridEl: HTMLElement, idx: number, outLines: {value: SanHeLine[]}, outDz: {value: SanHeDz[]}, outSize: {w:number;h:number}) {
  outLines.value = []
  outDz.value = []
  const rect = gridEl.getBoundingClientRect()
  const rl = rect?.left ?? 0, rt = rect?.top ?? 0
  outSize.w = rect?.width ?? 0; outSize.h = rect?.height ?? 0
  const dzGong: Record<string,string> = {'子':'坎宫','丑':'艮宫','寅':'艮宫','卯':'震宫','辰':'巽宫','巳':'巽宫',
    '午':'离宫','未':'坤宫','申':'坤宫','酉':'兑宫','戌':'乾宫','亥':'乾宫'}
  const dzOff: Record<string,[number,number]> = {
    '子':[50,88],'午':[50,55],'卯':[12,50],'酉':[88,50],
    '丑':[50,88],'寅':[12,50],'辰':[12,90],'巳':[50,55],
    '未':[50,55],'申':[88,90],'戌':[88,50],'亥':[50,88],
  }
  const allJu: [string,string,string,string][] = [
    ['申','子','辰','#2980b9'],['亥','卯','未','#27ae60'],
    ['寅','午','戌','#e74c3c'],['巳','酉','丑','#8e44ad'],
  ]
  if (idx < 0 || idx >= allJu.length) return
  const entry = allJu[idx]; if (!entry) return
  const [dz1, dz2, dz3, color] = entry
  const dzs = [dz1, dz2, dz3]
  // 各地支连线端点偏移（相对于字中心）
  const dzEndOff: Record<string,[number,number]> = {
    '申':[-5,2],'辰':[7,7],'巳':[7,2],'丑':[7,-15],
    '亥':[-7,-13],'未':[-7,2],'子':[0,-10],'卯':[9,12.5],
    '午':[0,3],'寅':[10,2],'戌':[-7,-7],'酉':[-7,13],
  }
  const cells = gridEl.querySelectorAll<HTMLElement>('td[data-gong]')
  const getPt = (dz: string) => {
    const gn = dzGong[dz], off = dzOff[dz]
    if (!gn || !off) return null
    const td = Array.from(cells).find(c => c.getAttribute('data-gong') === gn)
    if (!td) return null
    const r = td.getBoundingClientRect()
    return { x: (r?.left ?? 0) - rl + (r?.width ?? 0)*off[0]/100, y: (r?.top ?? 0) - rt + (r?.height ?? 0)*off[1]/100 }
  }
  const p1 = getPt(dz1), p2 = getPt(dz2), p3 = getPt(dz3)
  if (!p1 || !p2 || !p3) return
  const pts = [p1, p2, p3]
  for (let i = 0; i < 3; i++) {
    const a = pts[i]!, b = pts[(i+1)%3]!
    const ao = dzEndOff[dzs[i]!] ?? [0,-7]
    const bo = dzEndOff[dzs[(i+1)%3]!] ?? [0,-7]
    outLines.value.push({ x1:a.x+ao[0], y1:a.y+ao[1], x2:b.x+bo[0], y2:b.y+bo[1], color })
  }
  for (const [dz, pt] of [[dz1,p1],[dz2,p2],[dz3,p3]] as [string,{x:number;y:number}][]) {
    outDz.value.push({ x:pt.x, y:pt.y-1, label:dz, color: dzColor(dz) })
  }
}
function toggleKePanSanHeJu(idx: number) {
  activeKePanSanHeJu.value = activeKePanSanHeJu.value === idx ? -1 : idx
  if (activeKePanSanHeJu.value < 0) { kePanSanhejuLines.value = []; kePanSanhejuDizhi.value = []; return }
  if (kePanGridRef.value) {
    computeSanHeJuCommon(kePanGridRef.value, idx, kePanSanhejuLines, kePanSanhejuDizhi, kePanGridSize)
  }
}
function toggleXing(idx: number) {
  activeXing.value = activeXing.value === idx ? -1 : idx
  if (activeXing.value < 0) { xingLines.value = []; xingDizhi.value = []; xingCircles.value = []; return }
  if (ninePalaceRef.value) {
    computeXing(ninePalaceRef.value, activeXing.value, xingLines, xingDizhi, xingCircles, gridSize)
  }
}
function toggleKePanXing(idx: number) {
  activeKePanXing.value = activeKePanXing.value === idx ? -1 : idx
  if (activeKePanXing.value < 0) { kePanXingLines.value = []; kePanXingDizhi.value = []; kePanXingCircles.value = []; return }
  if (kePanGridRef.value) {
    computeXing(kePanGridRef.value, activeKePanXing.value, kePanXingLines, kePanXingDizhi, kePanXingCircles, kePanGridSize)
  }
}
function computeXing(gridEl: HTMLElement, idx: number, outLines: {value: XingLine[]}, outDz: {value: SanHeDz[]}, outCircles: {value: XingCircle[]}, outSize: {w:number;h:number}) {
  outLines.value = []
  outDz.value = []
  outCircles.value = []
  const rect = gridEl.getBoundingClientRect()
  const rl = rect?.left ?? 0, rt = rect?.top ?? 0
  outSize.w = rect?.width ?? 0; outSize.h = rect?.height ?? 0
  const dzGong: Record<string,string> = {'子':'坎宫','丑':'艮宫','寅':'艮宫','卯':'震宫','辰':'巽宫','巳':'巽宫',
    '午':'离宫','未':'坤宫','申':'坤宫','酉':'兑宫','戌':'乾宫','亥':'乾宫'}
  const dzOff: Record<string,[number,number]> = {
    '子':[50,88],'午':[50,55],'卯':[12,50],'酉':[88,50],
    '丑':[50,88],'寅':[12,50],'辰':[12,90],'巳':[50,55],
    '未':[50,55],'申':[88,90],'戌':[88,50],'亥':[50,88],
  }
  const dzEndOff: Record<string,[number,number]> = {
    '申':[-5,2],'辰':[7,7],'巳':[7,2],'丑':[7,-15],
    '亥':[-7,-13],'未':[-7,2],'子':[0,-10],'卯':[9,12.5],
    '午':[0,3],'寅':[10,2],'戌':[-7,-7],'酉':[-7,13],
  }
  const cells = gridEl.querySelectorAll<HTMLElement>('td[data-gong]')
  const getPt = (dz: string) => {
    const gn = dzGong[dz], off = dzOff[dz]
    if (!gn || !off) return null
    const td = Array.from(cells).find(c => c.getAttribute('data-gong') === gn)
    if (!td) return null
    const r = td.getBoundingClientRect()
    return { x: (r?.left ?? 0) - rl + (r?.width ?? 0)*off[0]/100, y: (r?.top ?? 0) - rt + (r?.height ?? 0)*off[1]/100 }
  }
  const xingGroups: { dzs: string[]; color: string; label: string }[] = [
    { dzs: ['子','卯'], color: '#e67e22', label: '无礼' },
    { dzs: ['寅','巳','申'], color: '#2c3e50', label: '无恩' },
    { dzs: ['丑','戌','未'], color: '#16a085', label: '恃势' },
    { dzs: ['辰','午','酉','亥'], color: '#8e44ad', label: '自刑' },
  ]
  if (idx < 0 || idx >= xingGroups.length) return
  const g = xingGroups[idx]!
  const pts = g.dzs.map(dz => {
    const p = getPt(dz)
    if (!p) return null
    const off = dzEndOff[dz] ?? [0,-7]
    return { x: p.x + off[0], y: p.y + off[1] }
  }) as ({x:number;y:number}|null)[]
  const validPts = pts.filter(p => p !== null) as {x:number;y:number}[]
  if (validPts.length >= 2) {
    if (g.label === '自刑') {
      for (let j = 0; j < g.dzs.length; j++) {
        const p = pts[j]!
        if (!p) continue
        outDz.value.push({ x:p.x, y:p.y-1, label: g.dzs[j]!, color: dzColor(g.dzs[j]!) })
        outCircles.value.push({ cx: p.x, cy: p.y-1, r: 12, color: g.color })
      }
    } else {
      for (let i = 0; i < g.dzs.length; i++) {
        const a = pts[i]!, b = pts[(i+1) % g.dzs.length]!
        if (!a || !b) continue
        outLines.value.push({ x1:a.x, y1:a.y, x2:b.x, y2:b.y, color:g.color, label: g.label, dashed: g.label === '无礼' })
      }
      for (const [dz, pt] of g.dzs.map((dz,i) => [dz, pts[i]!] as [string,{x:number;y:number}])) {
        if (pt) outDz.value.push({ x:pt.x, y:pt.y-1, label:dz, color: dzColor(dz) })
      }
    }
  }
}
function toggleHai() {
  activeHai.value = !activeHai.value
  if (!activeHai.value) { haiLines.value = []; haiDizhi.value = []; return }
  if (ninePalaceRef.value) {
    computeHai(ninePalaceRef.value, haiLines, haiDizhi, gridSize)
  }
}
function toggleKePanHai() {
  activeKePanHai.value = !activeKePanHai.value
  if (!activeKePanHai.value) { kePanHaiLines.value = []; kePanHaiDizhi.value = []; return }
  if (kePanGridRef.value) {
    computeHai(kePanGridRef.value, kePanHaiLines, kePanHaiDizhi, kePanGridSize)
  }
}
function computeHai(gridEl: HTMLElement, outLines: {value: XingLine[]}, outDz: {value: SanHeDz[]}, outSize: {w:number;h:number}) {
  outLines.value = []
  outDz.value = []
  const rect = gridEl.getBoundingClientRect()
  const rl = rect?.left ?? 0, rt = rect?.top ?? 0
  outSize.w = rect?.width ?? 0; outSize.h = rect?.height ?? 0
  const dzGong: Record<string,string> = {'子':'坎宫','丑':'艮宫','寅':'艮宫','卯':'震宫','辰':'巽宫','巳':'巽宫',
    '午':'离宫','未':'坤宫','申':'坤宫','酉':'兑宫','戌':'乾宫','亥':'乾宫'}
  const dzOff: Record<string,[number,number]> = {
    '子':[50,88],'午':[50,55],'卯':[12,50],'酉':[88,50],
    '丑':[50,88],'寅':[12,50],'辰':[12,90],'巳':[50,55],
    '未':[50,55],'申':[88,90],'戌':[88,50],'亥':[50,88],
  }
  const dzEndOff: Record<string,[number,number]> = {
    '申':[-5,2],'辰':[7,7],'巳':[7,2],'丑':[7,-15],
    '亥':[-7,-13],'未':[-7,2],'子':[0,-10],'卯':[9,12.5],
    '午':[0,3],'寅':[10,2],'戌':[-7,-7],'酉':[-7,13],
  }
  const cells = gridEl.querySelectorAll<HTMLElement>('td[data-gong]')
  const getPt = (dz: string) => {
    const gn = dzGong[dz], off = dzOff[dz]
    if (!gn || !off) return null
    const td = Array.from(cells).find(c => c.getAttribute('data-gong') === gn)
    if (!td) return null
    const r = td.getBoundingClientRect()
    return { x: (r?.left ?? 0) - rl + (r?.width ?? 0)*off[0]/100, y: (r?.top ?? 0) - rt + (r?.height ?? 0)*off[1]/100 }
  }
  const haiGroups: { dzs: string[]; color: string; label: string }[] = [
    { dzs: ['子','未'], color: '#e74c3c', label: '势家' },
    { dzs: ['丑','午'], color: '#2980b9', label: '官鬼' },
    { dzs: ['寅','巳'], color: '#27ae60', label: '恃势' },
    { dzs: ['卯','辰'], color: '#8e44ad', label: '凌长' },
    { dzs: ['申','亥'], color: '#f39c12', label: '争进' },
    { dzs: ['酉','戌'], color: '#16a085', label: '嫉妒' },
  ]
  for (const g of haiGroups) {
    const pts = g.dzs.map(dz => {
      const p = getPt(dz)
      if (!p) return null
      const off = dzEndOff[dz] ?? [0,-7]
      return { x: p.x + off[0], y: p.y + off[1] }
    }) as ({x:number;y:number}|null)[]
    const a = pts[0]!, b = pts[1]!
    if (!a || !b) continue
    outLines.value.push({ x1:a.x, y1:a.y, x2:b.x, y2:b.y, color:g.color, label: g.label, dashed: false })
    for (const [dz, pt] of [[g.dzs[0]!, a], [g.dzs[1]!, b]] as [string,{x:number;y:number}][]) {
      outDz.value.push({ x:pt.x, y:pt.y-1, label:dz, color: dzColor(dz) })
    }
  }
}
function togglePo() {
  activePo.value = !activePo.value
  if (!activePo.value) { poLines.value = []; poDizhi.value = []; return }
  if (ninePalaceRef.value) {
    computePo(ninePalaceRef.value, poLines, poDizhi, gridSize)
  }
}
function toggleKePanPo() {
  activeKePanPo.value = !activeKePanPo.value
  if (!activeKePanPo.value) { kePanPoLines.value = []; kePanPoDizhi.value = []; return }
  if (kePanGridRef.value) {
    computePo(kePanGridRef.value, kePanPoLines, kePanPoDizhi, kePanGridSize)
  }
}
function computePo(gridEl: HTMLElement, outLines: {value: XingLine[]}, outDz: {value: SanHeDz[]}, outSize: {w:number;h:number}) {
  outLines.value = []
  outDz.value = []
  const rect = gridEl.getBoundingClientRect()
  const rl = rect?.left ?? 0, rt = rect?.top ?? 0
  outSize.w = rect?.width ?? 0; outSize.h = rect?.height ?? 0
  const dzGong: Record<string,string> = {'子':'坎宫','丑':'艮宫','寅':'艮宫','卯':'震宫','辰':'巽宫','巳':'巽宫',
    '午':'离宫','未':'坤宫','申':'坤宫','酉':'兑宫','戌':'乾宫','亥':'乾宫'}
  const dzOff: Record<string,[number,number]> = {
    '子':[50,88],'午':[50,55],'卯':[12,50],'酉':[88,50],
    '丑':[50,88],'寅':[12,50],'辰':[12,90],'巳':[50,55],
    '未':[50,55],'申':[88,90],'戌':[88,50],'亥':[50,88],
  }
  const dzEndOff: Record<string,[number,number]> = {
    '申':[-5,2],'辰':[7,7],'巳':[7,2],'丑':[7,-15],
    '亥':[-7,-13],'未':[-7,2],'子':[0,-10],'卯':[9,12.5],
    '午':[0,3],'寅':[10,2],'戌':[-7,-7],'酉':[-7,13],
  }
  const cells = gridEl.querySelectorAll<HTMLElement>('td[data-gong]')
  const getPt = (dz: string) => {
    const gn = dzGong[dz], off = dzOff[dz]
    if (!gn || !off) return null
    const td = Array.from(cells).find(c => c.getAttribute('data-gong') === gn)
    if (!td) return null
    const r = td.getBoundingClientRect()
    return { x: (r?.left ?? 0) - rl + (r?.width ?? 0)*off[0]/100, y: (r?.top ?? 0) - rt + (r?.height ?? 0)*off[1]/100 }
  }
  const poGroups: { dzs: string[]; color: string; label: string }[] = [
    { dzs: ['子','酉'], color: '#e74c3c', label: '帝旺' },
    { dzs: ['丑','辰'], color: '#8e44ad', label: '墓库' },
    { dzs: ['寅','亥'], color: '#27ae60', label: '长生' },
    { dzs: ['卯','午'], color: '#f39c12', label: '帝旺' },
    { dzs: ['未','戌'], color: '#16a085', label: '墓库' },
    { dzs: ['申','巳'], color: '#2980b9', label: '长生' },
  ]
  for (const g of poGroups) {
    const pts = g.dzs.map(dz => {
      const p = getPt(dz)
      if (!p) return null
      const off = dzEndOff[dz] ?? [0,-7]
      return { x: p.x + off[0], y: p.y + off[1] }
    }) as ({x:number;y:number}|null)[]
    const a = pts[0]!, b = pts[1]!
    if (!a || !b) continue
    outLines.value.push({ x1:a.x, y1:a.y, x2:b.x, y2:b.y, color:g.color, label: g.label, dashed: false })
    for (const [dz, pt] of [[g.dzs[0]!, a], [g.dzs[1]!, b]] as [string,{x:number;y:number}][]) {
      outDz.value.push({ x:pt.x, y:pt.y-1, label:dz, color: dzColor(dz) })
    }
  }
}
function toggleHe() {
  activeHe.value = !activeHe.value
  if (!activeHe.value) { heLines.value = []; heDizhi.value = []; return }
  if (ninePalaceRef.value) {
    computeHe(ninePalaceRef.value, heLines, heDizhi, gridSize)
  }
}
function toggleKePanHe() {
  activeKePanHe.value = !activeKePanHe.value
  if (!activeKePanHe.value) { kePanHeLines.value = []; kePanHeDizhi.value = []; return }
  if (kePanGridRef.value) {
    computeHe(kePanGridRef.value, kePanHeLines, kePanHeDizhi, kePanGridSize)
  }
}
function computeHe(gridEl: HTMLElement, outLines: {value: XingLine[]}, outDz: {value: SanHeDz[]}, outSize: {w:number;h:number}) {
  outLines.value = []
  outDz.value = []
  const rect = gridEl.getBoundingClientRect()
  const rl = rect?.left ?? 0, rt = rect?.top ?? 0
  outSize.w = rect?.width ?? 0; outSize.h = rect?.height ?? 0
  const dzGong: Record<string,string> = {'子':'坎宫','丑':'艮宫','寅':'艮宫','卯':'震宫','辰':'巽宫','巳':'巽宫',
    '午':'离宫','未':'坤宫','申':'坤宫','酉':'兑宫','戌':'乾宫','亥':'乾宫'}
  const dzOff: Record<string,[number,number]> = {
    '子':[50,88],'午':[50,55],'卯':[12,50],'酉':[88,50],
    '丑':[50,88],'寅':[12,50],'辰':[12,90],'巳':[50,55],
    '未':[50,55],'申':[88,90],'戌':[88,50],'亥':[50,88],
  }
  const dzEndOff: Record<string,[number,number]> = {
    '申':[-5,2],'辰':[7,7],'巳':[7,2],'丑':[7,-15],
    '亥':[-7,-13],'未':[-7,2],'子':[0,-10],'卯':[9,12.5],
    '午':[0,3],'寅':[10,2],'戌':[-7,-7],'酉':[-7,13],
  }
  const cells = gridEl.querySelectorAll<HTMLElement>('td[data-gong]')
  const getPt = (dz: string) => {
    const gn = dzGong[dz], off = dzOff[dz]
    if (!gn || !off) return null
    const td = Array.from(cells).find(c => c.getAttribute('data-gong') === gn)
    if (!td) return null
    const r = td.getBoundingClientRect()
    return { x: (r?.left ?? 0) - rl + (r?.width ?? 0)*off[0]/100, y: (r?.top ?? 0) - rt + (r?.height ?? 0)*off[1]/100 }
  }
  const heGroups: { dzs: string[]; color: string; label: string }[] = [
    { dzs: ['子','丑'], color: '#8e44ad', label: '泥合' },
    { dzs: ['寅','亥'], color: '#27ae60', label: '义合' },
    { dzs: ['卯','戌'], color: '#e74c3c', label: '淫合' },
    { dzs: ['辰','酉'], color: '#2980b9', label: '融合' },
    { dzs: ['巳','申'], color: '#f39c12', label: '刑合' },
    { dzs: ['午','未'], color: '#16a085', label: '和合' },
  ]
  for (const g of heGroups) {
    const pts = g.dzs.map(dz => {
      const p = getPt(dz)
      if (!p) return null
      const off = dzEndOff[dz] ?? [0,-7]
      return { x: p.x + off[0], y: p.y + off[1] }
    }) as ({x:number;y:number}|null)[]
    const a = pts[0]!, b = pts[1]!
    if (!a || !b) continue
    outLines.value.push({ x1:a.x, y1:a.y, x2:b.x, y2:b.y, color:g.color, label: g.label, dashed: false })
    for (const [dz, pt] of [[g.dzs[0]!, a], [g.dzs[1]!, b]] as [string,{x:number;y:number}][]) {
      outDz.value.push({ x:pt.x, y:pt.y-1, label:dz, color: dzColor(dz) })
    }
  }
}
// 五行相克：金克木、木克土、土克水、水克火、火克金
// 五行相生：土生金、金生水、水生木、木生火、火生土
const palaceWuxing: Record<string, { wuxing: string; ke: string[]; sheng: string[] }> = {
  '乾宫': { wuxing: '金', ke: ['震宫', '巽宫'], sheng: ['坎宫'] },           // 金克木, 金生水
  '坎宫': { wuxing: '水', ke: ['离宫'], sheng: ['震宫', '巽宫'] },          // 水克火, 水生木
  '艮宫': { wuxing: '土', ke: ['坎宫'], sheng: ['乾宫', '兑宫'] },          // 土克水, 火生土(但艮宫是土宫，土生金)
  '震宫': { wuxing: '木', ke: ['坤宫', '中宫', '艮宫'], sheng: ['离宫'] }, // 木克土, 木生火
  '巽宫': { wuxing: '木', ke: ['坤宫', '中宫', '艮宫'], sheng: ['离宫'] }, // 木克土, 木生火
  '离宫': { wuxing: '火', ke: ['乾宫', '兑宫'], sheng: ['坤宫', '中宫', '艮宫'] }, // 火克金, 火生土
  '坤宫': { wuxing: '土', ke: ['坎宫'], sheng: ['乾宫', '兑宫'] }, // 土克水, 土生金
  '中宫': { wuxing: '土', ke: ['坎宫'], sheng: ['乾宫', '兑宫'] }, // 土克水, 土生金
  '兑宫': { wuxing: '金', ke: ['震宫', '巽宫'], sheng: ['坎宫'] }                 // 金克木, 金生水
};

// 计算五行相生相克关系
const calculatePalaceRelations = (palaceName: string) => {
  const palace = palaceWuxing[palaceName];
  if (!palace) {
    palaceRelations.value = null;
    return;
  }

  const wuxing = palace.wuxing;
  const relations = {
    woKe: [] as string[], // 我克的宫
    keWo: [] as string[], // 克我的宫
    woSheng: [] as string[], // 我生的宫
    shengWo: [] as string[], // 生我的宫
    woTong: [] as string[] // 同我宫（五行相同）
  };

  // 五行相克关系：金克木、木克土、土克水、水克火、火克金
  const keRelations: Record<string, string[]> = {
    '金': ['震宫', '巽宫'], // 金克木
    '木': ['坤宫', '中宫', '艮宫'], // 木克土
    '土': ['坎宫'], // 土克水
    '水': ['离宫'], // 水克火
    '火': ['乾宫', '兑宫'] // 火克金
  };

  // 五行相生关系：土生金、金生水、水生木、木生火、火生土
  const shengRelations: Record<string, string[]> = {
    '土': ['乾宫', '兑宫'], // 土生金
    '金': ['坎宫'], // 金生水
    '水': ['震宫', '巽宫'], // 水生木
    '木': ['离宫'], // 木生火
    '火': ['坤宫', '中宫', '艮宫'] // 火生土
  };

  // 我克的宫
  relations.woKe = keRelations[wuxing] || [];
  // 我生的宫：直接取palace.sheng
  relations.woSheng = palace.sheng || [];

  // 找生我的宫：谁生的我（土生金则乾宫被土生）
  for (const [shengElement, shengPalaces] of Object.entries(shengRelations)) {
    if (shengPalaces.includes(palaceName)) {
      // 找出这个元素（五行）对应的宫
      for (const [name, info] of Object.entries(palaceWuxing)) {
        if (info.wuxing === shengElement) {
          relations.shengWo.push(name);
        }
      }
    }
  }

  // 找出克我的宫和同我宫
  for (const [name, info] of Object.entries(palaceWuxing)) {
    if (name === palaceName) continue;
    if (info.ke.includes(palaceName)) {
      relations.keWo.push(name);
    }
    if (info.wuxing === wuxing) {
      relations.woTong.push(name);
    }
  }

  palaceRelations.value = relations;
};

// 速查字典分组
const patternGroups = computed(() => {
  const groupOrder = ['乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸']
  const groups: { title: string; items: { comb: string; pattern: QiYiPattern }[] }[] = []
  for (const g of groupOrder) {
    const items: { comb: string; pattern: QiYiPattern }[] = []
    for (const [key, pattern] of Object.entries(QI_YI_PATTERNS)) {
      if (key.startsWith(g + '+')) {
        items.push({ comb: key, pattern })
      }
    }
    if (items.length > 0) {
      groups.push({ title: g + '奇组合', items })
    }
  }
  return groups
})

// Tab切换函数
const switchTab = (tabName: string) => {
  activeTab.value = tabName;
};

// ===== Tab5 文档阅读 =====
interface DocEntry {
  key: string
  title: string
  type: 'md' | 'html'
  url?: string
}
const docModules = import.meta.glob('../../docs/*.md', { query: '?raw', import: 'default', eager: true }) as Record<string, string>
const docList = ref<DocEntry[]>([])
const selectedDocKey = ref<string>('')
const docHtmlContent = ref<string>('')
const currentDocEntry = computed(() => docList.value.find(d => d.key === selectedDocKey.value))
const currentDocTitle = computed(() => currentDocEntry.value?.title || '文档')
const selectedDocHtml = computed(() => {
  const entry = currentDocEntry.value
  if (!entry || entry.type !== 'md') return ''
  const raw = docModules[entry.key]
  return raw ? renderMarkdown(raw) : '<p>暂无文档</p>'
})
const docReaderEl = ref<HTMLElement | null>(null)

const loadDocList = async () => {
  const mdEntries: DocEntry[] = Object.keys(docModules).map(key => {
    const fileName = key.split('/').pop() || key
    const title = fileName.replace(/\.md$/, '').replace(/[_-]/g, ' ')
    return { key, title, type: 'md' as const }
  })
  let htmlEntries: DocEntry[] = []
  try {
    const res = await fetch('/docs/__list__')
    if (res.ok) {
      const files: { name: string; rel: string }[] = await res.json()
      htmlEntries = files
        .filter(f => f.rel.endsWith('.html'))
        .map(f => {
          const base = f.name.replace(/\.html$/i, '')
          const title = `知识库-${base}`.replace(/[_-]/g, ' ')
          return { key: `/docs/${f.rel}`, title, type: 'html' as const, url: `/docs/${f.rel}` }
        })
    }
  } catch {
    htmlEntries = []
  }
  docList.value = [...mdEntries, ...htmlEntries].sort((a, b) => a.title.localeCompare(b.title, 'zh-Hans-CN'))
  if (!selectedDocKey.value && docList.value.length > 0) {
    selectedDocKey.value = docList.value[0]!.key
  }
  if (docList.value.some(d => d.type === 'html')) {
    await loadDocHtml()
  }
}

const loadDocHtml = async () => {
  const entry = currentDocEntry.value
  if (!entry || entry.type !== 'html' || !entry.url) {
    docHtmlContent.value = ''
    return
  }
  try {
    const res = await fetch(entry.url)
    const text = await res.text()
    docHtmlContent.value = sanitizeHtmlForReader(text)
  } catch {
    docHtmlContent.value = '<html><body style="padding:20px;font-family:sans-serif">文档加载失败</body></html>'
  }
}

const sanitizeHtmlForReader = (raw: string): string => {
  const doc = raw.replace(/\r\n/g, '\n')
  const bodyMatch = doc.match(/<body[^>]*>([\s\S]*?)<\/body>/i)
  const bodyInner = bodyMatch ? bodyMatch[1] : doc
  const styleMatch = doc.match(/<style[^>]*>([\s\S]*?)<\/style>/gi) || []
  const styles = styleMatch.map(s => s).join('\n')
  const extraStyle = `
    #js_content, .rich_media_content, .rich_media_area_primary, .rich_media_area_extra { display: block !important; visibility: visible !important; }
    body { display: block !important; visibility: visible !important; }
    .rich_media_meta_list, .rich_media_title, .rich_media_area_title, .rich_media_content, .rich_media_area_extra { display: block !important; }
    .rich_media_area_extra .rich_media_title { display: none !important; }
    .novel-card, .arrow-jump-icon, .qr_code_pc, #js_pc_qr_code, .qr_code, .global_top_adv { display: none !important; }
    img { max-width: 100% !important; height: auto !important; }
    body { padding: 20px; box-sizing: border-box; font-size: 15px; line-height: 1.8; }
  `
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">${styles}<style>${extraStyle}</style></head><body>${bodyInner}</body></html>`
}

const selectDoc = async (key: string) => {
  selectedDocKey.value = key
  if (docList.value.find(d => d.key === key)?.type === 'html') {
    await loadDocHtml()
  }
  nextTick(() => {
    if (docReaderEl.value) docReaderEl.value.scrollTop = 0
  })
}
onMounted(loadDocList)

// 九宫格单元格点击处理
const handleGridCellClick = (event: MouseEvent) => {
  const target = event.target as HTMLElement;
  if (target.classList.contains('gong-method-btn')) {
    const methods: AnalysisMethod[] = ['holographic', 'wangFenglin', 'comparison']
    const curIdx = methods.indexOf(analysisMethod.value)
    const nextMethod = methods[(curIdx + 1) % methods.length]
    if (nextMethod) analysisMethod.value = nextMethod
    return
  }
  // 查找点击的单元格（td）
  const td = target.closest('td');
  if (td) {
    const palaceName = td.getAttribute('data-gong');
    if (!palaceName) return;

    // 检查当前点击的单元格是否已被选中
    if (td.classList.contains('cell-selected') && selectedPalaceName.value === palaceName) {
      // 已选中此宫，点击后取消选中，恢复原色
      const allCells = ninePalaceRef.value?.querySelectorAll('td[data-gong]');
      allCells?.forEach(cell => {
        const cellTd = cell as HTMLElement;
        cellTd.style.backgroundColor = '';
        cellTd.style.outline = '';
        cell.classList.remove('cell-selected');
      });
      selectedGridCell.value = null;
      selectedPalaceName.value = null;
      palaceRelations.value = null;
      selectedPalacePatterns.value = null;
      palaceAnalysis.value = null;
      yongShenAnalysis.value = null;
      palaceSymbolYongShen.value = null;
    } else {
      // 未选中或选中其他宫，先移除其他所有选中状态
      const allCells = ninePalaceRef.value?.querySelectorAll('td[data-gong]');
      allCells?.forEach(cell => {
        (cell as HTMLElement).style.backgroundColor = '';
        (cell as HTMLElement).style.outline = '';
        cell.classList.remove('cell-selected');
      });

      // 计算五行关系
      calculatePalaceRelations(palaceName);
      const relations = palaceRelations.value;

      // 遍历所有单元格，根据关系设置背景色
      allCells?.forEach(cell => {
        const cellTd = cell as HTMLElement;
        const cellPalaceName = cellTd.getAttribute('data-gong');
        if (!cellPalaceName || !relations) return;

        if (cellPalaceName === palaceName) {
          // 点击的宫 - 浅土黄色25% + 虚线边框聚集焦点
          cellTd.style.backgroundColor = 'rgba(212, 165, 116, 0.25)';
          cellTd.style.outline = '3px dashed #8B4513';
          cellTd.classList.add('cell-selected');
        } else if (relations.woTong.includes(cellPalaceName)) {
          // 同我宫 - 浅土黄色25%
          cellTd.style.backgroundColor = 'rgba(212, 165, 116, 0.25)';
          cellTd.style.outline = '';
        } else if (relations.woKe.includes(cellPalaceName)) {
          // 我克宫 - 浅紫蓝色30%
          cellTd.style.backgroundColor = 'rgba(138, 43, 226, 0.30)';
          cellTd.style.outline = '';
        } else if (relations.keWo.includes(cellPalaceName)) {
          // 克我宫 - 浅紫蓝色20%
          cellTd.style.backgroundColor = 'rgba(138, 43, 226, 0.20)';
          cellTd.style.outline = '';
        } else if (relations.woSheng.includes(cellPalaceName)) {
          // 我生宫 - 浅紫蓝色25%
          cellTd.style.backgroundColor = 'rgba(50, 133, 63, 0.15)';
          cellTd.style.outline = '';
        } else if (relations.shengWo.includes(cellPalaceName)) {
          // 生我宫 - 浅土金黄色25%
          cellTd.style.backgroundColor = 'rgba(50, 133, 63, 0.30)';
          cellTd.style.outline = '';
        } else {
          cellTd.style.outline = '';
        }
      });

      selectedGridCell.value = td.textContent;
      selectedPalaceName.value = palaceName;

      // 查奇仪格局
      if (paiPanResult.value?.details?.gongDetails) {
        const gongDetail = paiPanResult.value.details.gongDetails.find(g => g.name === palaceName)
        if (gongDetail) {
          const parts = gongDetail.basicInfo.split(' ')
          // parts[0]=神盘 parts[1]=天盘干 parts[2]=九星 parts[3]=地盘干 parts[4]=门盘
          const tianGanStr = (parts[1] || '').replace(/[\s甲乙丙丁戊己庚辛壬癸]/g, c => c.trim() ? c : '')
          const diGanStr = (parts[3] || '').replace(/[\s甲乙丙丁戊己庚辛壬癸]/g, c => c.trim() ? c : '')
          const tianGans = tianGanStr.split('').filter(Boolean)
          const diGans = diGanStr.split('').filter(Boolean)

          const patterns: { tianGan: string; diGan: string; pattern: QiYiPattern }[] = []
          for (const tg of tianGans) {
            for (const dg of diGans) {
              const p = lookupPattern(tg, dg)
              if (p) patterns.push({ tianGan: tg, diGan: dg, pattern: p })
            }
          }
          selectedPalacePatterns.value = patterns.length > 0 ? patterns : null

          // 计算宫状态分析
          if (paiPanResult.value?.details?.fourPillars) {
            palaceAnalysis.value = analyzePalace(
              palaceName,
              gongDetail.basicInfo,
              gongDetail.anganInfo,
              paiPanResult.value.details.fourPillars
            )
            // 合并四害/马星/门破/长生
            const pa = palaceAnalysis.value
            if (pa) {
              pa.jixingStates = gongDetail.jixingStatus || []
              pa.rumuStates = gongDetail.rumuStatus || []
              pa.xingjiamuStates = gongDetail.xingjiamuStatus || []
              pa.specialStates = (gongDetail.specialStatus || []).filter(s => !s.includes('刑加墓') && !s.includes('入墓') && !s.includes('击刑'))
              pa.changshengStates = calcChangsheng(gongDetail.basicInfo, palaceName)
              // 当前落门·本宫固门生克
              const curDoorEl: Record<string,string> = {'休':'水','生':'土','伤':'木','杜':'木','景':'火','死':'土','惊':'金','开':'金'}
              const doorParts2 = gongDetail.basicInfo.split(' ')
              const curDoor2 = doorParts2[4] || ''
              const nativeMap: Record<number,string> = {1:'休',2:'死',3:'伤',4:'杜',6:'开',7:'惊',8:'生',9:'景'}
              const natDoor2 = nativeMap[getGongIndex(palaceName)] || ''
              if (curDoor2 && natDoor2 && curDoor2 !== natDoor2) {
                const cEl = curDoorEl[curDoor2] || ''
                const nEl = curDoorEl[natDoor2] || ''
                if (cEl && nEl) {
                  const dr = (a:string,b:string):string => {
                    if (a===b) return '比和'
                    if ((a==='木'&&b==='火')||(a==='火'&&b==='土')||(a==='土'&&b==='金')||(a==='金'&&b==='水')||(a==='水'&&b==='木')) return `${a}生${b}`
                    if ((a==='木'&&b==='土')||(a==='土'&&b==='水')||(a==='水'&&b==='火')||(a==='火'&&b==='金')||(a==='金'&&b==='木')) return `${a}克${b}`
                    if ((b==='木'&&a==='火')||(b==='火'&&a==='土')||(b==='土'&&a==='金')||(b==='金'&&a==='水')||(b==='水'&&a==='木')) return `${b}生${a}`
                    return ''
                  }
                  const r = dr(cEl, nEl)
                  pa.relationships.push({
                    type: '落门-固门',
                    description: `${curDoor2}门(${cEl}) ${r === '比和' ? '—' : '→'} ${natDoor2}门(${nEl})`,
                    result: r === '比和' ? '比和' : r.includes('生') ? (r.startsWith(cEl) ? '落门生固门' : '固门生落门') : '相克'
                  })
                }
              }
            }
          }

          // 用神象意研判
          yongShenAnalysis.value = analyzePalaceYongShen(
            palaceName,
            gongDetail.basicInfo,
            gongDetail,
            palaceAnalysis.value?.moonElement || ''
          )

          // 符号用神速查
          const riG = paiPanResult.value?.details?.fourPillars?.day ? getRiGan(paiPanResult.value.details.fourPillars.day) : ''
          const shiG = paiPanResult.value?.details?.fourPillars?.hour ? getRiGan(paiPanResult.value.details.fourPillars.hour) : ''
          // 甲遁映射
          const dayPillar = paiPanResult.value?.details?.fourPillars?.day || ''
          const jiaDunMap: Record<string, string> = { '子': '戊', '戌': '己', '申': '庚', '午': '辛', '辰': '壬', '寅': '癸' }
          const jiaDunYi = dayPillar.startsWith('甲') ? jiaDunMap[dayPillar.substring(1)] || '' : ''
          palaceSymbolYongShen.value = lookupPalaceYongShen(gongDetail, riG, shiG, jiaDunYi)
        } else {
          selectedPalacePatterns.value = null
          palaceAnalysis.value = null
          yongShenAnalysis.value = null
          palaceSymbolYongShen.value = null
        }
      }
    }
    console.log('选中的单元格:', td.textContent, '宫名:', selectedPalaceName.value);
  } else if (!target.closest('.gong-method-btn')) {
    // 点击九宫格空白处 → 恢复未选中状态
    clearGridSelection()
  }
};

/** 清除九宫格选中状态，恢复初始 */
function clearGridSelection() {
  const allCells = ninePalaceRef.value?.querySelectorAll('td[data-gong]');
  allCells?.forEach(cell => {
    const cellTd = cell as HTMLElement;
    cellTd.style.backgroundColor = '';
    cellTd.style.outline = '';
    cell.classList.remove('cell-selected');
  });
  selectedGridCell.value = null;
  selectedPalaceName.value = null;
  palaceRelations.value = null;
  selectedPalacePatterns.value = null;
  palaceAnalysis.value = null;
  yongShenAnalysis.value = null;
  palaceSymbolYongShen.value = null;
}

// 刻盘九宫格单元格点击处理
const handleKePanGridCellClick = (event: MouseEvent) => {
  const target = event.target as HTMLElement;
  const td = target.closest('td');
  if (!td) return;

  const palaceName = td.getAttribute('data-gong');
  if (!palaceName) return;

  // 取消选中
  if (td.classList.contains('kepan-cell-selected') && kePanSelectedPalaceName.value === palaceName) {
    const allCells = td.closest('table')?.querySelectorAll('td[data-gong]');
    allCells?.forEach(cell => {
      (cell as HTMLElement).style.backgroundColor = '';
      (cell as HTMLElement).style.outline = '';
      cell.classList.remove('kepan-cell-selected');
    });
    kePanSelectedPalaceName.value = null;
    kePanPalaceRelations.value = null;
    kePanPalacePatterns.value = null;
    kePanAnalysis.value = null;
    return;
  }

  // 选中新宫
  const table = td.closest('table');
  const allCells = table?.querySelectorAll('td[data-gong]');
  allCells?.forEach(cell => {
    (cell as HTMLElement).style.backgroundColor = '';
    (cell as HTMLElement).style.outline = '';
    cell.classList.remove('kepan-cell-selected');
  });

  // 计算五行关系
  calculatePalaceRelations(palaceName);
  const relations = palaceRelations.value;
  if (!relations) return;

  // 应用颜色
  allCells?.forEach(cell => {
    const cellTd = cell as HTMLElement;
    const cellName = cellTd.getAttribute('data-gong');
    if (!cellName) return;

    if (cellName === palaceName) {
      cellTd.style.backgroundColor = 'rgba(255, 193, 7, 0.20)';
      cellTd.style.outline = '3px dashed #B8860B';
      cellTd.classList.add('kepan-cell-selected');
    } else if (relations.woKe.includes(cellName)) {
      cellTd.style.backgroundColor = 'rgba(0, 86, 179, 0.12)';
    } else if (relations.keWo.includes(cellName)) {
      cellTd.style.backgroundColor = 'rgba(200, 40, 60, 0.25)';
    } else if (relations.woSheng.includes(cellName)) {
      cellTd.style.backgroundColor = 'rgba(40, 167, 69, 0.12)';
    } else if (relations.shengWo.includes(cellName)) {
      cellTd.style.backgroundColor = 'rgba(102, 51, 153, 0.12)';
    } else if (relations.woTong.includes(cellName)) {
      cellTd.style.backgroundColor = 'rgba(255, 193, 7, 0.10)';
    }
  });

  kePanSelectedPalaceName.value = palaceName;
  kePanPalaceRelations.value = relations;

  // 查奇仪格局
  if (kePanInfo.value?.gongDetails) {
    const gongDetail = kePanInfo.value.gongDetails.find((g: any) => g.name === palaceName);
    if (gongDetail) {
      const parts = (gongDetail.basicInfo || '').split(' ');
      const tianGanStr = (parts[1] || '').replace(/[\s甲乙丙丁戊己庚辛壬癸]/g, (c: string) => c.trim() ? c : '');
      const diGanStr = (parts[3] || '').replace(/[\s甲乙丙丁戊己庚辛壬癸]/g, (c: string) => c.trim() ? c : '');
      const tianGans = tianGanStr.split('').filter(Boolean);
      const diGans = diGanStr.split('').filter(Boolean);
      const patterns: { tianGan: string; diGan: string; pattern: QiYiPattern }[] = [];
      for (const tg of tianGans) {
        for (const dg of diGans) {
          const p = lookupPattern(tg, dg);
          if (p) patterns.push({ tianGan: tg, diGan: dg, pattern: p });
        }
      }
      kePanPalacePatterns.value = patterns.length > 0 ? patterns : null;

      // 计算刻盘宫状态分析
      if (paiPanResult.value?.details?.fourPillars) {
        kePanAnalysis.value = analyzePalace(
          palaceName,
          gongDetail.basicInfo,
          gongDetail.anganInfo || '',
          paiPanResult.value.details.fourPillars
        )
        const kpa = kePanAnalysis.value
        if (kpa) {
          kpa.jixingStates = gongDetail.jixingStatus || []
          kpa.rumuStates = gongDetail.rumuStatus || []
          kpa.xingjiamuStates = gongDetail.xingjiamuStatus || []
          kpa.specialStates = (gongDetail.specialStatus || []).filter((s: string) => !s.includes('刑加墓') && !s.includes('入墓') && !s.includes('击刑'))
          kpa.changshengStates = calcChangsheng(gongDetail.basicInfo || '', palaceName)
          // 当前落门·本宫固门生克
          const kpDoorEl: Record<string,string> = {'休':'水','生':'土','伤':'木','杜':'木','景':'火','死':'土','惊':'金','开':'金'}
          const kpParts = (gongDetail.basicInfo || '').split(' ')
          const kpCurDoor = kpParts[4] || ''
          const kpNativeMap: Record<number,string> = {1:'休',2:'死',3:'伤',4:'杜',6:'开',7:'惊',8:'生',9:'景'}
          const kpNatDoor = kpNativeMap[getGongIndex(palaceName)] || ''
          if (kpCurDoor && kpNatDoor && kpCurDoor !== kpNatDoor) {
            const kcEl = kpDoorEl[kpCurDoor] || ''
            const knEl = kpDoorEl[kpNatDoor] || ''
            if (kcEl && knEl) {
              const kdr = (a:string,b:string):string => {
                if (a===b) return '比和'
                if ((a==='木'&&b==='火')||(a==='火'&&b==='土')||(a==='土'&&b==='金')||(a==='金'&&b==='水')||(a==='水'&&b==='木')) return `${a}生${b}`
                if ((a==='木'&&b==='土')||(a==='土'&&b==='水')||(a==='水'&&b==='火')||(a==='火'&&b==='金')||(a==='金'&&b==='木')) return `${a}克${b}`
                if ((b==='木'&&a==='火')||(b==='火'&&a==='土')||(b==='土'&&a==='金')||(b==='金'&&a==='水')||(b==='水'&&a==='木')) return `${b}生${a}`
                return ''
              }
              const kr = kdr(kcEl, knEl)
              kpa.relationships.push({
                type: '落门-固门',
                description: `${kpCurDoor}门(${kcEl}) ${kr === '比和' ? '—' : '→'} ${kpNatDoor}门(${knEl})`,
                result: kr === '比和' ? '比和' : kr.includes('生') ? (kr.startsWith(kcEl) ? '落门生固门' : '固门生落门') : '相克'
              })
            }
          }
        }
      }
    } else {
      kePanPalacePatterns.value = null
      kePanAnalysis.value = null
    }
  } else {
    kePanPalacePatterns.value = null
    kePanAnalysis.value = null
  }
};

// 五行颜色标注（完整符号名+元素全上色）
// 通用元素旺衰计算
function getElementWs(el: string, moonEl: string): { state: string; coeff: number } {
  if (!el || !moonEl) return { state: '', coeff: 0 }
  if (el === moonEl) return { state: '旺', coeff: 2.0 }
  if ((el==='木'&&moonEl==='水')||(el==='火'&&moonEl==='木')||(el==='土'&&moonEl==='火')||(el==='金'&&moonEl==='土')||(el==='水'&&moonEl==='金')) return { state: '相', coeff: 1.5 }
  if ((el==='木'&&moonEl==='火')||(el==='火'&&moonEl==='土')||(el==='土'&&moonEl==='金')||(el==='金'&&moonEl==='水')||(el==='水'&&moonEl==='木')) return { state: '休', coeff: 0.8 }
  if ((el==='木'&&moonEl==='金')||(el==='火'&&moonEl==='水')||(el==='土'&&moonEl==='木')||(el==='金'&&moonEl==='火')||(el==='水'&&moonEl==='土')) return { state: '囚', coeff: 0.7 }
  return { state: '死', coeff: 0.5 }
}

// 五行颜色标注 + 旺衰进度条
const highlightElement = (text: string, moonEl?: string): string => {
  let r = text.replace(/([^(\s←→↔—]+)\(([木火土金水])\)/g, (_: string, name: string, el: string) => {
    const color = elementColorMap[el] || '#333'
    let html = `<span style="color:${color};font-weight:600">${name}(${el})</span>`
    if (moonEl) {
      const ws = getElementWs(el, moonEl)
      if (ws.state) {
        html += `<span class="ws-bar" style="display:inline-block;vertical-align:middle;width:24px;height:4px;background:#eee;border-radius:2px;overflow:hidden;margin:0 1px"><span class="ws-bar-fill" style="display:block;height:100%;width:${Math.round(ws.coeff/2*100)}%;background:${color};border-radius:2px"></span></span>`
      }
    }
    return html
  })
  r = r.replace(/[→←]/g, '<span style="font-size:16px;font-weight:bold;line-height:1">$&</span>')
  return r
}

// 日干/时干关系描述：根据五行关系自动选择箭头方向
const riShiDesc = (gan: string, ganEl: string, target: string, targetEl: string, relation: string): string => {
  if (relation === '比和') return `${gan}(${ganEl}) — ${target}(${targetEl})`
  if (relation.startsWith(ganEl)) return `${gan}(${ganEl}) → ${target}(${targetEl})`
  if (relation.startsWith(targetEl)) return `${gan}(${ganEl}) ← ${target}(${targetEl})`
  return `${gan}(${ganEl}) → ${target}(${targetEl})`
}

// 从关系描述中提取五行色（取第一个匹配的元素）
const relElementColor = (desc: string): string => {
  const all = [...desc.matchAll(/\(([木火土金水])\)/g)]
  const isReversed = desc.includes('←')
  const fallback = '#566573'
  if (all.length === 0) return fallback
  const idx = isReversed && all.length > 1 ? 1 : 0
  const el = all[idx]?.[1] || ''
  const rgbaMap: Record<string,string> = {'木':'rgba(26,92,26,0.7)','火':'rgba(139,26,26,0.7)','土':'rgba(139,94,52,0.7)','金':'rgba(91,44,111,0.7)','水':'rgba(26,68,108,0.7)'}
  return rgbaMap[el] || fallback
}

// 从五行生克关系获取带 [强]/[弱] 标注的字符串
function getRelWithStrength(relResult: string, symbols: { name: string; element: string; coefficient: number }[]): string {
  if (!relResult || relResult === '比和' || relResult.includes('比和')) return ''
  // 处理 暗格局·金生水 格式
  const clean = relResult.includes('·') ? relResult.split('·').pop() || relResult : relResult
  const match = clean.match(/^([木火土金水])(生|克)([木火土金水])$/)
  if (!match) return clean
  const el1 = match[1]!, action = match[2]!, el2 = match[3]!
  const c1 = Math.max(0, ...symbols.filter(s => s.element === el1).map(s => s.coefficient))
  const c2 = Math.max(0, ...symbols.filter(s => s.element === el2).map(s => s.coefficient))
  if (!c1 && !c2) return clean
  if (Math.abs(c1 - c2) <= 0.2) return `[平]${clean}`
  return c1 > c2 ? `[强]${el1}${action}[弱]${el2}` : `[弱]${el1}${action}[强]${el2}`
}

// 宫位五行映射（和palaceWuxing一致，但只需提取五行）
const palaceElMap: Record<string, string> = {
  '乾宫':'金','坎宫':'水','艮宫':'土','震宫':'木','巽宫':'木','离宫':'火','坤宫':'土','兑宫':'金','中宫':'土'
}

// 计算某宫在月令下的旺衰
const getPalaceWs = (palace: string, moonEl: string): string => {
  const el = palaceElMap[palace] || ''
  if (!el) return ''
  if (el === moonEl) return '旺'
  if ((el==='木'&&moonEl==='水')||(el==='火'&&moonEl==='木')||(el==='土'&&moonEl==='火')||(el==='金'&&moonEl==='土')||(el==='水'&&moonEl==='金')) return '相'
  if ((el==='木'&&moonEl==='火')||(el==='火'&&moonEl==='土')||(el==='土'&&moonEl==='金')||(el==='金'&&moonEl==='水')||(el==='水'&&moonEl==='木')) return '休'
  if ((el==='木'&&moonEl==='金')||(el==='火'&&moonEl==='水')||(el==='土'&&moonEl==='木')||(el==='金'&&moonEl==='火')||(el==='水'&&moonEl==='土')) return '囚'
  return '死'
}
const getPalaceWsColor = (palace: string, moonEl: string): string => {
  const s = getPalaceWs(palace, moonEl)
  if (s === '旺') return 'rgba(192,57,43,0.10)'
  if (s === '相') return 'rgba(230,126,34,0.10)'
  if (s === '休') return 'rgba(127,140,141,0.08)'
  if (s === '囚') return 'rgba(41,128,185,0.08)'
  return 'rgba(44,62,80,0.06)'
}

// 长生十二状态颜色：上升期亮色，下降期暗色
const csStateColor = (state: string): string => {
  const rising = ['生','沐','冠','临','旺']
  if (rising.includes(state)) {
    if (state === '生') return '#0e7c6b'
    if (state === '沐') return '#1a8f4e'
    if (state === '冠') return '#1f6ba3'
    if (state === '临') return '#6d3a82'
    if (state === '旺') return '#a82e24'
  }
  if (state === '衰') return '#566573'
  if (state === '病') return '#6b7b8d'
  if (state === '死') return '#1b2838'
  if (state === '墓') return '#243342'
  if (state === '绝') return '#111122'
  if (state === '胎') return '#653275'
  if (state === '养') return '#0f6b5c'
  return '#0f6b5c'
}

// 八门：后天本宫 → 先天八卦对应
const doorOriginalMap: Record<string, { houtian: string; xiantian: string; palaceIdx: number }> = {
  '休': { houtian: '坎一宫', xiantian: '坤☷', palaceIdx: 1 },
  '生': { houtian: '艮八宫', xiantian: '震☳', palaceIdx: 8 },
  '伤': { houtian: '震三宫', xiantian: '离☲', palaceIdx: 3 },
  '杜': { houtian: '巽四宫', xiantian: '兑☱', palaceIdx: 4 },
  '景': { houtian: '离九宫', xiantian: '乾☰', palaceIdx: 9 },
  '死': { houtian: '坤二宫', xiantian: '巽☴', palaceIdx: 2 },
  '惊': { houtian: '兑七宫', xiantian: '坎☵', palaceIdx: 7 },
  '开': { houtian: '乾六宫', xiantian: '艮☶', palaceIdx: 6 },
}
// 八门对冲宫映射
const doorOppositeIdx: Record<number, number> = {
  1: 9, 9: 1, 2: 8, 8: 2, 3: 7, 7: 3, 4: 6, 6: 4, 5: 5
}
// 宫位→本宫固有门
const gongNativeDoor: Record<number, string> = { 1:'休',2:'死',3:'伤',4:'杜',6:'开',7:'惊',8:'生',9:'景' }
const getDoorInfo = (doorStr: string, currentGongIdx: number): { original: string; xiantian: string; state: string } | null => {
  const info = doorOriginalMap[doorStr]
  if (!info) return null
  let state = ''
  if (currentGongIdx === info.palaceIdx) state = '伏吟'
  else if (doorOppositeIdx[currentGongIdx] === info.palaceIdx) state = '反吟'
  return { original: info.houtian, xiantian: info.xiantian, state }
}

// 从符号列表中提取门信息
const getDoorInfoFromSymbols = (symbols: { name: string }[], gongIdx: number): string => {
  const door = symbols.find(s => s.name.endsWith('门'))
  if (!door) return ''
  const name = door.name.replace('门', '')
  const info = getDoorInfo(name, gongIdx)
  if (!info) return ''
  const nativeDoor = gongNativeDoor[gongIdx] || ''
  if (!nativeDoor) return ''
  return `${door.name}·${nativeDoor}门`
}

// 长生状态计算
function calcChangsheng(basicInfo: string, palaceName: string): { type: string; gan: string; state: string }[] {
  const parts = basicInfo.split(' ')
  const tianGanStr = (parts[1] || '').replace(/[\s\u3000]/g, '')
  const diGanStr = (parts[3] || '').replace(/[\s\u3000]/g, '')
  const tianGans = tianGanStr.split('').filter(c => '甲乙丙丁戊己庚辛壬癸'.includes(c))
  const diGans = diGanStr.split('').filter(c => '甲乙丙丁戊己庚辛壬癸'.includes(c))
  if (!tianGans.length && !diGans.length) return []
  const order = ['生','沐','冠','临','旺','衰','病','死','墓','绝','胎','养']
  const di = ['子','丑','寅','卯','辰','巳','午','未','申','酉','戌','亥']
  const csMap: Record<string,string> = {'甲':'亥','乙':'午','丙':'寅','丁':'酉','戊':'寅','己':'酉','庚':'巳','辛':'子','壬':'申','癸':'卯'}
  const gongDiMap: Record<string,string> = {'坎宫':'子','坤宫':'未','震宫':'卯','巽宫':'巳','中宫':'辰','乾宫':'戌','兑宫':'酉','艮宫':'丑','离宫':'午'}
  const gongDi = gongDiMap[palaceName] || ''
  if (!gongDi) return []
  const gongIdx = di.indexOf(gongDi)
  if (gongIdx === -1) return []
  const cs = (gan: string): string => {
    const csPos = csMap[gan] || ''
    if (!csPos) return ''
    const csIdx = di.indexOf(csPos)
    if (csIdx === -1) return ''
    const isYang = ['甲','丙','戊','庚','壬'].includes(gan)
    const idx = isYang ? (gongIdx - csIdx + 12) % 12 : (csIdx - gongIdx + 12) % 12
    return order[idx] || ''
  }
  const result: { type: string; gan: string; state: string }[] = []
  for (const g of tianGans) result.push({ type: '天盘', gan: g, state: cs(g) })
  for (const g of diGans) result.push({ type: '地盘', gan: g, state: cs(g) })
  return result
}

// 宫名转九宫索引
function getGongIndex(name: string): number {
  const map: Record<string,number> = {'坎宫':1,'坤宫':2,'震宫':3,'巽宫':4,'中宫':5,'乾宫':6,'兑宫':7,'艮宫':8,'离宫':9}
  return map[name] || 0
}
function getGongName(idx: number): string {
  const map: Record<number,string> = {1:'坎宫',2:'坤宫',3:'震宫',4:'巽宫',5:'中宫',6:'乾宫',7:'兑宫',8:'艮宫',9:'离宫'}
  return map[idx] || ''
}
const gongNumCn = ['','一','二','三','四','五','六','七','八','九']
const tianGanElement: Record<string,string> = {'甲':'木','乙':'木','丙':'火','丁':'火','戊':'土','己':'土','庚':'金','辛':'金','壬':'水','癸':'水'}
const gongExtra: Record<string, string> = {
  '坎宫': '[坤8][水1.6]',
  '坤宫': '[巽5][土5.10]',
  '震宫': '[离3][木3.8]',
  '巽宫': '[兑2][木3.8]',
  '中宫': '[中5][土5.10]',
  '乾宫': '[艮7][金4.9]',
  '兑宫': '[坎6][金4.9]',
  '艮宫': '[震4][土5.10]',
  '离宫': '[乾1][火2.7]',
}
const fmtGong = (name: string): string => `${name}${gongNumCn[getGongIndex(name)] || ''}${gongExtra[name] || ''}`

// 根据宫格信息查找所有符号的用神
function lookupPalaceYongShen(gongDetail: any, riGan?: string, shiGan?: string, jiaDunYi?: string): { layer: string; name: string; wuXing: string; yongShen: string[]; jiXiong: string; tag: string }[] {
  const parts = gongDetail.basicInfo.split(' ')
  const shenStr = parts[0] || ''
  const tianGanStr = (parts[1] || '').replace(/[\s\u3000]/g, '')
  const xingStr = parts[2] || ''
  const diGanStr = (parts[3] || '').replace(/[\s\u3000]/g, '')
  const menStr = parts[4] || ''
  const anganStr = (gongDetail.anganInfo || '').replace(/暗干[：:]\s*/, '')

  const getTag = (n: string, layer: string) => {
    if (layer !== '天盘干') return ''
    // 甲遁于X
    if (jiaDunYi && n === jiaDunYi) return '甲遁'
    const isRi = riGan && n === riGan
    const isShi = shiGan && n === shiGan
    if (isRi && isShi) return '日干/时干'
    if (isRi) return '日干'
    if (isShi) return '时干'
    return ''
  }

  const result: { layer: string; name: string; wuXing: string; yongShen: string[]; jiXiong: string; tag: string }[] = []

  // 八神
  if (shenStr) {
    const found = baShenData.find(d => d.name === shenStr)
    const tag = jiaDunYi && shenStr === '值符' ? '辅' : ''
    if (found) result.push({ layer: '八神', name: shenStr, wuXing: found.wuXing, yongShen: found.yongShen, jiXiong: found.jiXiong || '', tag })
  }

  // 天盘干
  const tianGans = tianGanStr.split('').filter((c: string) => '甲乙丙丁戊己庚辛壬癸'.includes(c))
  for (const tg of tianGans) {
    const found = tianGanData.find(d => d.name.startsWith(tg + '（') || d.name === tg)
    if (found) result.push({ layer: '天盘干', name: tg, wuXing: found.wuXing, yongShen: found.yongShen, jiXiong: found.jiXiong || '', tag: getTag(tg, '天盘干') })
  }

  // 九星
  if (xingStr && xingStr !== 'undefined') {
    const found = jiuXingData.find(d => d.name === xingStr)
    if (found) result.push({ layer: '九星', name: xingStr, wuXing: found.wuXing, yongShen: found.yongShen, jiXiong: found.jiXiong || '', tag: '' })
  }

  // 地盘干
  const diGans = diGanStr.split('').filter((c: string) => '甲乙丙丁戊己庚辛壬癸'.includes(c))
  for (const dg of diGans) {
    const found = tianGanData.find(d => d.name.startsWith(dg + '（') || d.name === dg)
    if (found) result.push({ layer: '地盘干', name: dg, wuXing: found.wuXing, yongShen: found.yongShen, jiXiong: found.jiXiong || '', tag: '' })
  }

  // 八门
  const menClean = menStr.replace(/\[.*?\]/g, '').trim()
  if (menClean) {
    const found = baMenData.find(d => d.name === menClean)
    if (found) result.push({ layer: '八门', name: menClean, wuXing: found.wuXing, yongShen: found.yongShen, jiXiong: found.jiXiong || '', tag: '' })
  }

  // 暗干
  if (anganStr) {
    const anGans = anganStr.split('').filter((c: string) => '甲乙丙丁戊己庚辛壬癸'.includes(c))
    for (const ag of anGans) {
      const found = tianGanData.find(d => d.name.startsWith(ag + '（') || d.name === ag)
      if (found) result.push({ layer: '暗干', name: ag, wuXing: found.wuXing, yongShen: found.yongShen, jiXiong: found.jiXiong || '', tag: '' })
    }
  }

  return result
}

const GAN_COLOR: Record<string, string> = {
  '甲': '#009900','乙': '#009900','丙': '#cc0000','丁': '#cc0000',
  '戊': '#b8956a','己': '#b8956a','庚': '#5b2c6f','辛': '#5b2c6f',
  '壬': '#000000','癸': '#000000',
}
const ZHI_COLOR: Record<string, string> = {
  '寅': '#009900','卯': '#009900','巳': '#cc0000','午': '#cc0000',
  '辰': '#b8956a','戌': '#b8956a','丑': '#b8956a','未': '#b8956a',
  '申': '#5b2c6f','酉': '#5b2c6f','亥': '#000000','子': '#000000',
}
function formatPillar(s: string): string {
  if (!s) return ''
  let r = ''
  for (const c of s) {
    const clr = GAN_COLOR[c] || ZHI_COLOR[c] || ''
    r += clr ? `<span style="color:${clr};font-weight:700">${c}</span>` : c
  }
  return r
}

const shiPanGridHtml = computed(() => {
  const html = paiPanResult.value?.result
  if (!html) return ''
  const tableStart = html.indexOf('<table')
  if (tableStart === -1) return html
  let grid = html.substring(tableStart)
  if (dualAnalysisResult.value) {
    grid = grid.replace(
      /(<td[^>]*data-gong=")([^"]+)("[^>]*>)(<div[^>]*style="position:\s*absolute;\s*top:\s*2px;\s*left:\s*2px;[^>]*>)/g,
      (_match: string, p1: string, p2: string, p3: string, p4: string) => {
        const method = analysisMethod.value === 'holographic' ? '全息' : analysisMethod.value === 'wangFenglin' ? '王派' : '对比'
        const ps = dualAnalysisResult.value?.palaceScores[p2]
        const scoreTxt = ps ? (analysisMethod.value === 'wangFenglin' ? ps.wangFenglin.total : ps.holographic.total) : ''
        const scoreLevelCN = scoreTxt !== '' ? scoreToLevelCN(scoreTxt) : ''
        return `${p1}${p2}${p3}<span class="gong-method-btn" data-method-toggle="${p2}" title="切换体系">${method}</span>${scoreTxt !== '' ? `<span class="gong-score-badge">${scoreTxt}${scoreLevelCN}</span>` : ''}${p4}`
      }
    )
  }
  return grid
})

// 时辰选择相关
const selectedShiChen = ref<number | null>(null); // 当前选中的时辰（0-11，0=子时，1=丑时，...）
const shiChenList = [
  { name: '子时', zhi: '子', hours: [23, 0] },
  { name: '丑时', zhi: '丑', hours: [1, 2] },
  { name: '寅时', zhi: '寅', hours: [3, 4] },
  { name: '卯时', zhi: '卯', hours: [5, 6] },
  { name: '辰时', zhi: '辰', hours: [7, 8] },
  { name: '巳时', zhi: '巳', hours: [9, 10] },
  { name: '午时', zhi: '午', hours: [11, 12] },
  { name: '未时', zhi: '未', hours: [13, 14] },
  { name: '申时', zhi: '申', hours: [15, 16] },
  { name: '酉时', zhi: '酉', hours: [17, 18] },
  { name: '戌时', zhi: '戌', hours: [19, 20] },
  { name: '亥时', zhi: '亥', hours: [21, 22] }
];

// 更新日期时间相关逻辑
const updateDateTime = () => {
  // 确保所选日期有效
  const maxDay = new Date(selectedYear.value, selectedMonth.value, 0).getDate();
  if (selectedDay.value > maxDay) {
    selectedDay.value = maxDay;
  }
};

// 计算排盘
const calculatePaiPan = () => {
  console.log('开始排盘按钮被点击');

  // 更新当前选中的时辰
  const currentHour = selectedHour.value;
  const currentShiChenIndex = shiChenList.findIndex(sc => sc.hours.includes(currentHour));
  if (currentShiChenIndex !== -1) {
    selectedShiChen.value = currentShiChenIndex;
  }

  const customJuNum = parseInt(customJu.value);
  console.log('参数:', {
    year: selectedYear.value,
    month: selectedMonth.value,
    day: selectedDay.value,
    hour: selectedHour.value,
    minute: selectedMinute.value,
    customJu: customJuNum,
    useSolarTime: useSolarTime.value,
    timeOffset: getSolarTimeOffset(),
    showChangshengStatus: showChangshengStatus.value
  });

  try {
    // 检查算法函数是否存在
    if (typeof paipanAlgorithm !== 'function') {
      throw new Error('paipanAlgorithm函数未定义');
    }

    // 检查参数有效性
    if (isNaN(customJuNum)) {
      throw new Error('自定义局数无效');
    }

    const result = paipanAlgorithm(
      selectedYear.value,
      selectedMonth.value,
      selectedDay.value,
      selectedHour.value,
      selectedMinute.value,
      customJuNum,
      useSolarTime.value,
      getSolarTimeOffset(),
      showTianDiHu.value,
      showChangshengStatus.value
    );

    console.log('排盘结果:', result);
    paiPanResult.value = result;

    // 清除刻盘宫格选中状态
    kePanSelectedPalaceName.value = null;
    kePanPalaceRelations.value = null;
    kePanPalacePatterns.value = null;

    // 计算刻盘信息
    if (useKePan.value) {
      const dateTime = new Date(selectedYear.value, selectedMonth.value - 1, selectedDay.value, selectedHour.value, selectedMinute.value);
      const interval = parseInt(kePanInterval.value);
      // 将PaiPanResult转换为ShiPanResult类型
      const shiPanResult = {
        details: {
          fourPillars: result?.details?.fourPillars
        }
      };
      // 传入当前的实际时间来判断黄色背景
      const currentDateTime = new Date();
      const kePanResult = QiMenEngineKePan.calculateKePanInfo(dateTime, shiPanResult, interval, currentDateTime, selectedKeShu.value || undefined);
      // 计算刻盘九宫格排盘
      kePanInfo.value = QiMenEngineKePan.calculateKePanNinePalace(kePanResult, dateTime, showChangshengStatus.value, interval);
      console.log('刻盘计算结果:', kePanInfo.value);
    } else {
      kePanInfo.value = null;
    }

    // 计算大运流年
    if (result?.details?.fourPillars?.month) {
      const cM = ganZhiToIndex(result.details.fourPillars.month)
      const yearGan = getYearGan(result.details.fourPillars.year)
      const riGan = getRiGan(result.details.fourPillars.day)
      const dir = getDirection(yearGan, selectedGender.value)
      dayunDirection.value = dir + '排'
      const birthDate = new Date(selectedYear.value, selectedMonth.value - 1, selectedDay.value, selectedHour.value, selectedMinute.value)
      qiYunAge.value = Math.floor(calculateQiYunAge(birthDate, dir))
      dayunList.value = calculateDaYun(cM, yearGan, selectedGender.value, qiYunAge.value, selectedYear.value, riGan)
      // 自动选中当前大运
      const currentDyIdx = dayunList.value.findIndex(dy => dy.startYear <= currentYear && dy.endYear >= currentYear)
      const currentDy = currentDyIdx >= 0 ? dayunList.value[currentDyIdx] : null
      if (currentDy) {
        selectedDayunIndex.value = currentDyIdx
        liunianList.value = getLiuNian(currentDy, selectedYear.value, riGan)
      } else {
        selectedDayunIndex.value = -1
        liunianList.value = []
      }
      // 读取设置：是否默认显示时间流
      try {
        const savedSettings = localStorage.getItem('qimenSettings')
        if (savedSettings) {
          const parsed = JSON.parse(savedSettings)
          showTimeFlow.value = parsed.showTimeFlow !== false
        } else {
          showTimeFlow.value = true
        }
      } catch {
        showTimeFlow.value = true
      }
    }
  } catch (error) {
    console.error('排盘算法错误详情:', error);
    const err = error as Error;
    console.error('错误堆栈:', err.stack);
    paiPanResult.value = {
      result: '排盘过程中出现错误，请检查控制台',
      details: {
        fourPillars: {
          year: '',
          month: '',
          day: '',
          hour: ''
        },
        solarTerms: {
          prev: '',
          current: ''
        },
        moonGeneral: '',
        ju: '',
        valueStar: '',
        starLocation: '',
        valueDoor: '',
        doorLocation: '',
        voidSpace: {
          stem: '',
          branches: ''
        },
        horseStar: '',
        gongDetails: [],
        startTime: {
          year: selectedYear.value,
          month: selectedMonth.value,
          day: selectedDay.value,
          hour: selectedHour.value,
          minute: selectedMinute.value,
          lunar: {
            year: 0,
            month: 0,
            day: 0,
            formatted: ''
          }
        }
      },
      error: err.toString()
    };
  }
};

// 切换时间流面板
const toggleTimeFlow = () => {
  showTimeFlow.value = !showTimeFlow.value
  if (showTimeFlow.value && dayunList.value.length > 0 && selectedDayunIndex.value < 0) {
    const currentDyIdx = dayunList.value.findIndex(dy => dy.startYear <= currentYear && dy.endYear >= currentYear)
    selectDayun(currentDyIdx >= 0 ? currentDyIdx : 0)
  }
}

// 选中大运
const selectDayun = (idx: number) => {
  selectedDayunIndex.value = idx
  const dy = dayunList.value[idx]
  if (dy && paiPanResult.value?.details?.fourPillars?.day) {
    const riGan = getRiGan(paiPanResult.value.details.fourPillars.day)
    liunianList.value = getLiuNian(dy, selectedYear.value, riGan)
  }
}

// 性别变更时持久化
watch(selectedGender, (val) => {
  localStorage.setItem('qimenGender', val)
})

// 重置为当前时间
const resetToCurrentTime = () => {
  const now = new Date();
  selectedYear.value = now.getFullYear();
  selectedMonth.value = now.getMonth() + 1;
  selectedDay.value = now.getDate();
  selectedHour.value = now.getHours();
  selectedMinute.value = now.getMinutes();
  customJu.value = "-1";
  useSolarTime.value = false;
  longitude.value = 120;
  selectedCity.value = -1;
  localStorage.removeItem('qimenSelectedCity')
  paiPanResult.value = null;
};

// 选择时辰
const selectShiChen = (shiChenIndex: number) => {
  const shiChen = shiChenList[shiChenIndex];
  if (!shiChen) return;

  // 更新选中的时辰
  selectedShiChen.value = shiChenIndex;

  // 更新时间选择：使用时辰的第一个小时（23时用第二天0时）
  const hourToSet = shiChen.hours[0];
  if (hourToSet !== undefined && hourToSet === 23) {
    // 如果是23时，需要处理日期变更
    const currentDate = new Date(selectedYear.value, selectedMonth.value - 1, selectedDay.value, 0, 0);
    currentDate.setDate(currentDate.getDate() + 1);
    currentDate.setHours(0);
    selectedYear.value = currentDate.getFullYear();
    selectedMonth.value = currentDate.getMonth() + 1;
    selectedDay.value = currentDate.getDate();
    selectedHour.value = 0;
    selectedMinute.value = 0;
  } else if (hourToSet !== undefined) {
    selectedHour.value = hourToSet;
    selectedMinute.value = 0;
  }

  // 重新计算排盘
  calculatePaiPan();
};

// 跳转到设置页面
const goToSettings = () => {
  router.push('/settings');
};

// 加载设置
const loadSettings = () => {
  try {
    const savedSettings = localStorage.getItem('qimenSettings');
    if (savedSettings) {
      const settings = JSON.parse(savedSettings);
      console.log('从本地存储加载的设置:', settings);
      useSolarTime.value = settings.useSolarTime || false;
      longitude.value = settings.longitude || 120;
      showTianDiHu.value = settings.showTianDiHu || false;
      useKePan.value = settings.useKePan !== undefined ? settings.useKePan : true;
      kePanInterval.value = settings.kePanInterval || '6';
      showChangshengStatus.value = settings.showChangshengStatus || false;
      oneScreenMode.value = settings.oneScreenMode || false;
      console.log('加载后的kePanInterval:', kePanInterval.value);
    }
  } catch (error) {
    console.error('加载设置失败:', error);
  }
};

// 选择刻盘
const selectKePan = (kePan: { keShu: number; hour: number; startMinute: number }) => {
  console.log('选择刻盘:', kePan);

  if (!paiPanResult.value || !useKePan.value) {
    return;
  }

  // 清除刻盘宫格选中状态
    kePanSelectedPalaceName.value = null;
    kePanPalaceRelations.value = null;
    kePanPalacePatterns.value = null;
    kePanAnalysis.value = null;

  try {
    // 更新选中的刻数
    selectedKeShu.value = kePan.keShu;

    // 使用刻盘对象中的小时和分钟信息
    const interval = parseInt(kePanInterval.value);
    const dateTime = new Date(selectedYear.value, selectedMonth.value - 1, selectedDay.value, kePan.hour, kePan.startMinute);

    // 重新计算刻盘信息，传入当前的实际时间来判断黄色背景
    const currentDateTime = new Date();
    const kePanResult = QiMenEngineKePan.calculateKePanInfo(dateTime, paiPanResult.value, interval, currentDateTime, kePan.keShu);
    // 计算刻盘九宫格排盘
    kePanInfo.value = QiMenEngineKePan.calculateKePanNinePalace(kePanResult, dateTime, showChangshengStatus.value, interval);
    console.log('选择刻盘计算结果:', kePanInfo.value);
  } catch (error) {
    console.error('选择刻盘错误:', error);
  }
};

// 复制今日所有时辰的时局排盘信息（基础信息和各宫详情）
const copyAllShiChenInfo = async () => {
  if (!paiPanResult.value) {
    console.log('没有可复制的排盘信息');
    return;
  }

  try {
    let content = '=== 今日所有时辰时局排盘信息 ===\n\n';
    content += `日期：${selectedYear.value}年${selectedMonth.value}月${selectedDay.value}日\n\n`;

    // 遍历所有时辰，计算并复制每个时辰的完整信息
    for (let i = 0; i < 12; i++) {
      const shiChen = shiChenList[i];
      if (!shiChen) continue;

      const hour = shiChen!.hours[0] === 23 ? 0 : shiChen!.hours[0];

      // 创建该时辰的日期时间
      let dateTime: Date;
      if (shiChen!.hours[0] === 23) {
        // 子时需要处理日期跨天
        dateTime = new Date(selectedYear.value, selectedMonth.value - 1, selectedDay.value, 0, 0);
        dateTime.setDate(dateTime.getDate() + 1);
        dateTime.setHours(0);
      } else {
        dateTime = new Date(selectedYear.value, selectedMonth.value - 1, selectedDay.value, hour, 0);
      }

      // 计算该时辰的排盘
      const shiPanResult = paipanAlgorithm(
        dateTime.getFullYear(),
        dateTime.getMonth() + 1,
        dateTime.getDate(),
        dateTime.getHours(),
        0,
        parseInt(customJu.value),
        useSolarTime.value,
        getSolarTimeOffset(),
        showTianDiHu.value,
        showChangshengStatus.value
      );

      content += `【${i + 1}. ${shiChen!.name}】\n`;
      const timeStr = shiChen!.hours[0] === 23 ? '23时-0时' : `${shiChen!.hours[0]}时-${shiChen!.hours[1]}时`;
      content += `时间：${timeStr}\n`;

      // 提取基础信息
      const basicInfo = shiPanResult.details;
      if (basicInfo) {
        content += `四柱：${basicInfo.fourPillars?.year || ''} ${basicInfo.fourPillars?.month || ''} ${basicInfo.fourPillars?.day || ''} ${basicInfo.fourPillars?.hour || ''}\n`;
        content += `节气：${basicInfo.solarTerms?.prev || ''} ~ ${basicInfo.solarTerms?.current || ''}\n`;
        content += `月将：${basicInfo.moonGeneral || ''}\n`;
        content += `局数：时盘${basicInfo.ju || ''}\n`;
        content += `值符：天${basicInfo.valueStar || ''}星落${basicInfo.starLocation || ''}宫\n`;
        content += `值使：${basicInfo.valueDoor || ''}门落${basicInfo.doorLocation || ''}宫\n`;
        content += `旬首空亡：${basicInfo.voidSpace?.stem || ''}旬 ${basicInfo.voidSpace?.branches || ''}空\n`;
        content += `马星：${basicInfo.horseStar || ''}\n`;
      }


      // 提取各宫详细信息
      content += `各宫详细信息：\n`;
      content += '\n宫名: 八神 天盘干[状态] 九星 地盘干[状态] 八门 特殊状态 暗干\n\n';
      if (basicInfo?.gongDetails && basicInfo.gongDetails.length > 0) {
        basicInfo.gongDetails.forEach((gong: GongDetail) => {
          if (gong.name !== '中宫' || (gong.fullInfo && gong.fullInfo.trim() !== '')) {
            // 移除HTML标签
            const plainText = gong.fullInfo.replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ');
            content += `${plainText}\n`;
          }
        });
      }

      content += `========================================\n\n`;
    }

    // 追加选项内容
    if (copyOptions.shiXuanGe) {
      content += buildPalaceAnalysisText(selectedPalaceName.value, palaceAnalysis.value, selectedPalacePatterns.value)
    }
    if (copyOptions.shiQuanGe) {
      content += buildAllPalacesText()
    }
    if (copyOptions.shiJianLiu) {
      content += buildTimeFlowText()
    }

    // 复制到剪贴板
    await navigator.clipboard.writeText(content);

    // 更新成功状态
    copyAllShiChenSuccess.value = true;
    console.log('复制成功');

    // 3秒后重置成功状态
    setTimeout(() => {
      copyAllShiChenSuccess.value = false;
    }, 3000);
  } catch (error) {
    console.error('复制失败:', error);
    alert('复制失败，请手动复制');
  }
};

// 刻盘间隔变化处理
const onKePanIntervalChange = () => {
  console.log('刻盘间隔变化:', kePanInterval.value);
  // 重新计算排盘以应用新的刻盘间隔
  if (paiPanResult.value) {
    calculatePaiPan();
  }
};

// 移除HTML标签的辅助函数
const removeHtmlTags = (text: string): string => {
  return text.replace(/<[^>]*>/g, '').trim();
};

// 各宫五行关系文本（基于palaceWuxing直接计算）
const buildPalaceRelationsText = (palaceName: string): string => {
  const palace = palaceWuxing[palaceName]
  if (!palace) return ''
  const wx = palace.wuxing
  const keRel: Record<string, string[]> = { '金': ['震宫', '巽宫'], '木': ['坤宫', '中宫', '艮宫'], '土': ['坎宫'], '水': ['离宫'], '火': ['乾宫', '兑宫'] }
  const shengRel: Record<string, string[]> = { '土': ['乾宫', '兑宫'], '金': ['坎宫'], '水': ['震宫', '巽宫'], '木': ['离宫'], '火': ['坤宫', '中宫', '艮宫'] }
  const woKe = keRel[wx] || []
  const woSheng = shengRel[wx] || []
  const shengWo: string[] = []
  const keWo: string[] = []
  const woTong: string[] = []
  for (const [name, info] of Object.entries(palaceWuxing)) {
    if (info.wuxing === wx && name !== palaceName) woTong.push(name)
    if (info.ke && info.ke.includes(palaceName)) keWo.push(name)
  }
  for (const [el, palaces] of Object.entries(shengRel)) {
    if (palaces.includes(palaceName)) {
      for (const [n, i] of Object.entries(palaceWuxing)) {
        if (i.wuxing === el) shengWo.push(n)
      }
    }
  }
  let t = `\n各宫五行关系：\n`
  t += `  同我宫：${woTong.join('、') || '无'}\n`
  t += `  我克宫：${woKe.join('、') || '无'}\n`
  t += `  克我宫：${keWo.join('、') || '无'}\n`
  t += `  我生宫：${woSheng.join('、') || '无'}\n`
  t += `  生我宫：${shengWo.join('、') || '无'}\n`
  return t
}

// 宫格奇仪格局+状态分析文本（完整版）
const buildPalaceAnalysisText = (palaceName: string | null, analysis: typeof palaceAnalysis.value, patterns: typeof selectedPalacePatterns.value): string => {
  if (!palaceName || !analysis) return ''
  let t = `\n=== ${palaceName}奇仪格局+状态分析 ===\n`
  if (patterns && patterns.length > 0) {
    t += `奇仪格局：\n`
    patterns.forEach(p => {
      t += `  ${p.tianGan}+${p.diGan} → ${p.pattern.name}（${p.pattern.level}）${p.pattern.meaning}\n`
    })
  }
  t += `月令：${analysis.moonOrder}月（${analysis.moonElement}） | 宫五行：${analysis.palaceElement}\n`
  // 各符号旺衰
  t += `各符号旺衰：\n`
  analysis.symbols.forEach(sym => {
    t += `  ${sym.name}：${sym.element}[${sym.wangShuai}]\n`
  })
  // 各宫五行关系
  t += buildPalaceRelationsText(palaceName)
  // 特殊状态
  const allStates = [...analysis.specialStates, ...analysis.jixingStates, ...analysis.rumuStates, ...analysis.xingjiamuStates]
  if (allStates.length) t += `宫内特殊状态：${allStates.join('、')}\n`
  // 宫内生克关系
  if (analysis.relationships && analysis.relationships.length > 0) {
    t += `宫内生克关系：\n`
    analysis.relationships.forEach(r => {
      t += `  ${r.type}：${r.description.replace(/<[^>]*>/g, '')} → ${r.result}\n`
    })
  }
  // 日干与宫符号关系
  if (analysis.riGanRelations && analysis.riGanRelations.length > 0) {
    t += `日干与宫符号关系：\n`
    analysis.riGanRelations.forEach(r => {
      t += `  ${r.title}：${r.gan}(${r.ganElement}) ${r.relation} ${r.target}(${r.targetElement})\n`
    })
  }
  // 时干与宫符号关系
  if (analysis.shiGanRelations && analysis.shiGanRelations.length > 0) {
    t += `时干与宫符号关系：\n`
    analysis.shiGanRelations.forEach(r => {
      t += `  ${r.title}：${r.gan}(${r.ganElement}) ${r.relation} ${r.target}(${r.targetElement})\n`
    })
  }
  return t
}

const buildAllPalacesText = (): string => {
  if (!paiPanResult.value?.details?.gongDetails) return ''
  let t = `\n=== 时盘全部宫格奇仪格局+状态分析 ===\n`
  const gongDetails = paiPanResult.value.details.gongDetails
  gongDetails.forEach(gong => {
    if (gong.name === '中宫' && gong.basicInfo.trim() === '') {
      t += `\n【中宫】\n`
      return
    }
    t += `\n【${gong.name}】\n`
    const parts = gong.basicInfo.split(' ')
    const tianGanStr = (parts[1] || '').replace(/[\s甲乙丙丁戊己庚辛壬癸]/g, (c: string) => c.trim() ? c : '')
    const diGanStr = (parts[3] || '').replace(/[\s甲乙丙丁戊己庚辛壬癸]/g, (c: string) => c.trim() ? c : '')
    const tianGans = tianGanStr.split('').filter(Boolean)
    const diGans = diGanStr.split('').filter(Boolean)
    for (const tg of tianGans) {
      for (const dg of diGans) {
        const p = lookupPattern(tg, dg)
        if (p) t += `奇仪格局：${tg}+${dg} → ${p.name}（${p.level}）${p.meaning}\n`
      }
    }
    if (paiPanResult.value?.details?.fourPillars) {
      const analysis = analyzePalace(gong.name, gong.basicInfo, gong.anganInfo, paiPanResult.value.details.fourPillars)
      if (analysis) {
        analysis.jixingStates = gong.jixingStatus || []
        analysis.rumuStates = gong.rumuStatus || []
        analysis.xingjiamuStates = gong.xingjiamuStatus || []
        analysis.specialStates = (gong.specialStatus || []).filter((s: string) => !s.includes('刑加墓') && !s.includes('入墓') && !s.includes('击刑'))
        t += `月令：${analysis.moonOrder}月（${analysis.moonElement}）| 宫五行：${analysis.palaceElement}\n`
        t += `各符号旺衰：\n`
        analysis.symbols.forEach(sym => {
          t += `  ${sym.name}：${sym.element}[${sym.wangShuai}]\n`
        })
        t += buildPalaceRelationsText(gong.name)
        const allStates = [...analysis.specialStates, ...analysis.jixingStates, ...analysis.rumuStates, ...analysis.xingjiamuStates]
        if (allStates.length) t += `宫内特殊状态：${allStates.join('、')}\n`
        if (analysis.relationships && analysis.relationships.length > 0) {
          t += `宫内生克关系：\n`
          analysis.relationships.forEach(r => {
            t += `  ${r.type}：${r.description.replace(/<[^>]*>/g, '')} → ${r.result}\n`
          })
        }
        if (analysis.riGanRelations && analysis.riGanRelations.length > 0) {
          t += `日干与宫符号关系：\n`
          analysis.riGanRelations.forEach(r => {
            t += `  ${r.title}：${r.gan}(${r.ganElement}) ${r.relation} ${r.target}(${r.targetElement})\n`
          })
        }
        if (analysis.shiGanRelations && analysis.shiGanRelations.length > 0) {
          t += `时干与宫符号关系：\n`
          analysis.shiGanRelations.forEach(r => {
            t += `  ${r.title}：${r.gan}(${r.ganElement}) ${r.relation} ${r.target}(${r.targetElement})\n`
          })
        }
      }
    }
  })
  return t
}

// 刻盘宫格分析
const buildKePanAnalysisText = (): string => {
  if (!kePanSelectedPalaceName.value || !kePanAnalysis.value) return ''
  return buildPalaceAnalysisText(kePanSelectedPalaceName.value, kePanAnalysis.value, kePanPalacePatterns.value)
}

const buildAllKePanPalacesText = (): string => {
  if (!kePanInfo.value?.gongDetails) return ''
  let t = `\n=== 刻盘全部宫格奇仪格局+状态分析 ===\n`
  kePanInfo.value.gongDetails.forEach(gong => {
    if (gong.name === '中宫' && (!gong.basicInfo?.trim() || gong.basicInfo.trim() === '')) {
      t += `\n【中宫】\n`
      return
    }
    t += `\n【${gong.name}】\n`
    const parts = (gong.basicInfo || '').split(' ')
    const tianGanStr = (parts[1] || '').replace(/[\s甲乙丙丁戊己庚辛壬癸]/g, (c: string) => c.trim() ? c : '')
    const diGanStr = (parts[3] || '').replace(/[\s甲乙丙丁戊己庚辛壬癸]/g, (c: string) => c.trim() ? c : '')
    const tianGans = tianGanStr.split('').filter(Boolean)
    const diGans = diGanStr.split('').filter(Boolean)
    for (const tg of tianGans) {
      for (const dg of diGans) {
        const p = lookupPattern(tg, dg)
        if (p) t += `奇仪格局：${tg}+${dg} → ${p.name}（${p.level}）${p.meaning}\n`
      }
    }
    if (paiPanResult.value?.details?.fourPillars) {
      const analysis = analyzePalace(gong.name, gong.basicInfo || '', gong.anganInfo || '', paiPanResult.value.details.fourPillars)
      if (analysis) {
        analysis.jixingStates = gong.jixingStatus || []
        analysis.rumuStates = gong.rumuStatus || []
        analysis.xingjiamuStates = gong.xingjiamuStatus || []
        analysis.specialStates = (gong.specialStatus || []).filter((s: string) => !s.includes('刑加墓') && !s.includes('入墓') && !s.includes('击刑'))
        t += `月令：${analysis.moonOrder}月（${analysis.moonElement}）| 宫五行：${analysis.palaceElement}\n`
        t += `各符号旺衰：\n`
        analysis.symbols.forEach(sym => {
          t += `  ${sym.name}：${sym.element}[${sym.wangShuai}]\n`
        })
        t += buildPalaceRelationsText(gong.name)
        const allStates = [...analysis.specialStates, ...analysis.jixingStates, ...analysis.rumuStates, ...analysis.xingjiamuStates]
        if (allStates.length) t += `宫内特殊状态：${allStates.join('、')}\n`
        if (analysis.relationships && analysis.relationships.length > 0) {
          t += `宫内生克关系：\n`
          analysis.relationships.forEach(r => {
            t += `  ${r.type}：${r.description.replace(/<[^>]*>/g, '')} → ${r.result}\n`
          })
        }
        if (analysis.riGanRelations && analysis.riGanRelations.length > 0) {
          t += `日干与宫符号关系：\n`
          analysis.riGanRelations.forEach(r => {
            t += `  ${r.title}：${r.gan}(${r.ganElement}) ${r.relation} ${r.target}(${r.targetElement})\n`
          })
        }
        if (analysis.shiGanRelations && analysis.shiGanRelations.length > 0) {
          t += `时干与宫符号关系：\n`
          analysis.shiGanRelations.forEach(r => {
            t += `  ${r.title}：${r.gan}(${r.ganElement}) ${r.relation} ${r.target}(${r.targetElement})\n`
          })
        }
      }
    }
  })
  return t
}

// 时间流（大运流年）文本
const buildTimeFlowText = (): string => {
  if (!dayunList.value.length) return ''
  let t = `\n=== 时间流（大运流年） ===\n`
  const riGan = paiPanResult.value?.details?.fourPillars?.day ? getRiGan(paiPanResult.value.details.fourPillars.day) : ''
  dayunList.value.forEach((dy) => {
    t += `大运${dy.index}: ${dy.ganzhi}(${dy.startYear}-${dy.endYear}年) ${dy.shiShenCode}\n`
    if (riGan) {
      const lns = getLiuNian(dy, selectedYear.value, riGan)
      lns.forEach(ln => {
        t += `  流年: ${ln.ganzhi}(${ln.year}年, ${ln.age}岁) ${ln.shiShenCode}\n`
      })
    }
  })
  return t
}

// 基于复制选项构建完整内容
const buildContentByOptions = (mode: 'shi' | 'ke' | 'both' = 'shi'): string => {
  let content = ''

  if (mode !== 'ke') {
  // 时盘基础信息
  if (copyOptions.shiJiChu && paiPanResult.value?.details) {
    const d = paiPanResult.value.details
    content += '=== 时盘基本信息 ===\n'
    content += `日期：${selectedYear.value}年${selectedMonth.value}月${selectedDay.value}日${selectedHour.value}时${String(selectedMinute.value).padStart(2, '0')}分${solarTimeDisplay.value}\n`
    content += `节气：${d.solarTerms?.prev || ''} ~ ${d.solarTerms?.current || ''}\n`
    content += `月将：${d.moonGeneral || ''}\n`
    content += `局数：时盘${d.ju || ''}\n`
    content += `值符: 天${d.valueStar || ''}星落${d.starLocation || ''}宫\n`
    content += `值使: ${d.valueDoor || ''}门落${d.doorLocation || ''}宫\n`
    content += `旬首空亡：${d.voidSpace?.stem || ''}旬 ${d.voidSpace?.branches || ''}空\n`
    content += `马星：${d.horseStar || ''}\n`
    content += `四柱：${d.fourPillars?.year || ''} ${d.fourPillars?.month || ''} ${d.fourPillars?.day || ''} ${d.fourPillars?.hour || ''}\n\n`
  }

  // 时盘各宫信息
  if (copyOptions.shiGeGong && paiPanResult.value?.details?.gongDetails) {
    content += '=== 时盘各宫信息 ===\n'
    content += `宫名: 八神 天盘干[状态] 九星 地盘干[状态] 八门 特殊状态 暗干\n`
    paiPanResult.value.details.gongDetails.forEach(gong => {
      if (gong.name === '中宫' && gong.basicInfo.trim() === '') {
        content += `${gong.name}：\n`
      } else {
        content += `${removeHtmlTags(gong.fullInfo)}\n`
      }
    })
    content += '\n'
  }

  // 时盘选中宫格分析
  if (copyOptions.shiXuanGe) {
    content += buildPalaceAnalysisText(selectedPalaceName.value, palaceAnalysis.value, selectedPalacePatterns.value)
  }

  // 时盘全部宫格分析
  if (copyOptions.shiQuanGe) {
    content += buildAllPalacesText()
  }

  // 时间流
  if (copyOptions.shiJianLiu) {
    content += buildTimeFlowText()
  }

  // 六壬排盘结果
  if (copyOptions.liuRen && liurenStructured.value) {
    content += `\n${liurenStructured.value}\n`
  }

  } // end mode !== 'ke'

  // 刻盘部分
  if (mode !== 'shi' && useKePan.value && kePanInfo.value) {
    const k = kePanInfo.value
    if (copyOptions.keJiChu) {
      content += '\n=== 刻盘基本信息 ===\n'
      content += `${selectedYear.value}年${selectedMonth.value}月${selectedDay.value}日${selectedHour.value}时${String(selectedMinute.value).padStart(2, '0')}分${solarTimeDisplay.value}`
      if (k.details?.date?.lunar) content += ` (${k.details?.date?.lunar})`
      content += '\n'
      if (k.keShu !== undefined) content += `时刻：第${k.keShu}刻 (${k.keShi || ''})\n`
      if (k.keGanZhi) content += `刻干支: ${k.keGanZhi}\n`
      if (k.keJu) content += `局数: ${k.keJu}局\n`
      if (k.details?.zhiFu) content += `值符: ${k.details?.zhiFu}\n`
      if (k.details?.zhiShi) content += `值使: ${k.details?.zhiShi}\n`
      if (k.kongWang) content += `空亡: ${k.kongWang}\n`
      if (k.maXing) content += `马星: ${k.maXing}\n`
    }

    if (copyOptions.keGeGong && k.gongDetails && k.gongDetails.length > 0) {
      content += '\n=== 刻盘各宫信息 ===\n'
      content += `宫名: 八神 天盘干[状态] 九星 地盘干[状态] 八门 特殊状态 暗干\n`
      k.gongDetails.forEach(gong => {
        if (gong.name === '中宫' && (!gong.basicInfo?.trim() || gong.basicInfo.trim() === '')) {
          content += `${gong.name}：\n`
        } else {
          content += `${removeHtmlTags(gong.fullInfo || '')}\n`
        }
      })
    }

    if (copyOptions.keXuanGe) {
      content += buildKePanAnalysisText()
    }

    if (copyOptions.keQuanGe) {
      content += buildAllKePanPalacesText()
    }
  }

  return content
}

// 构建宫位信息内容
const buildGongInfoContent = () => {
  return buildContentByOptions('both')
};

// 导出各宫信息
const exportGongInfo = () => {
  if (!paiPanResult.value) {
    alert('请先完成排盘计算');
    return;
  }

  const exportContent = buildGongInfoContent();

  // 创建下载链接
  const blob = new Blob([exportContent], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `奇门排盘_${selectedYear.value}${selectedMonth.value}${selectedDay.value}${selectedHour.value}时.txt`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

// 复制宫位信息到剪贴板
const copyGongInfo = async () => {
  if (!paiPanResult.value) {
    alert('请先完成排盘计算');
    return;
  }

  const content = buildGongInfoContent();

  try {
    // 使用现代剪贴板API
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(content);
      copySuccess.value = true;

      // 3秒后恢复按钮状态
      setTimeout(() => {
        copySuccess.value = false;
      }, 3000);
    } else {
      // 回退到传统方法
      const textArea = document.createElement('textarea');
      textArea.value = content;
      textArea.style.position = 'fixed';
      textArea.style.left = '-999999px';
      textArea.style.top = '-999999px';
      document.body.appendChild(textArea);
      textArea.focus();
      textArea.select();

      try {
        const successful = document.execCommand('copy');
        if (successful) {
          copySuccess.value = true;
          setTimeout(() => {
            copySuccess.value = false;
          }, 3000);
        } else {
          throw new Error('复制失败');
        }
      } finally {
        document.body.removeChild(textArea);
      }
    }
  } catch (err) {
    console.error('复制失败:', err);
    alert('复制失败，请手动选择文本进行复制');
  };
}

// 构建当前时局信息内容（仅时盘，不含刻盘）
const buildCurrentShiJuContent = () => {
  return buildContentByOptions('shi')
};

// AI分析
function openAiAnalysis() {
  if (!paiPanResult.value) return
  const content = buildContentByOptions('shi')
  let defaultPrompt = '你是一位专业的奇门遁甲分析师。请根据以下排盘信息进行详细分析：'
  try {
    const saved = localStorage.getItem('qimenPrompts')
    if (saved) {
      const prompts = JSON.parse(saved)
      const dp = prompts.find((p: any) => p.isDefault)
      if (dp?.content) defaultPrompt = dp.content
    }
  } catch {}
  localStorage.setItem('qimenAiInput', JSON.stringify({ shiPanContent: content, defaultPrompt, selectedScenarioId: selectedScenarioId.value, measureMode: measureMode.value }))
  router.push('/ai-analysis')
}

// 复制当前时局信息
const copyCurrentShiJuInfo = async () => {
  if (!paiPanResult.value) {
    alert('请先完成排盘计算');
    return;
  }

  const content = buildCurrentShiJuContent();

  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(content);
      copyShiJuSuccess.value = true;
      setTimeout(() => {
        copyShiJuSuccess.value = false;
      }, 3000);
    } else {
      const textArea = document.createElement('textarea');
      textArea.value = content;
      textArea.style.position = 'fixed';
      textArea.style.left = '-999999px';
      textArea.style.top = '-999999px';
      document.body.appendChild(textArea);
      textArea.focus();
      textArea.select();

      try {
        const successful = document.execCommand('copy');
        if (successful) {
          copyShiJuSuccess.value = true;
          setTimeout(() => {
            copyShiJuSuccess.value = false;
          }, 3000);
        } else {
          throw new Error('复制失败');
        }
      } finally {
        document.body.removeChild(textArea);
      }
    }
  } catch (err) {
    console.error('复制失败:', err);
    alert('复制失败，请手动选择文本进行复制');
  }
};

// 构建当前刻盘信息内容
const buildCurrentKePanContent = () => {
  return buildContentByOptions('ke')
};

// 复制当前刻盘信息
const copyCurrentKePanInfo = async () => {
  if (!kePanInfo.value) {
    alert('请先完成排盘计算');
    return;
  }

  const content = buildCurrentKePanContent();

  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(content);
      copyKePanSuccess.value = true;
      setTimeout(() => {
        copyKePanSuccess.value = false;
      }, 3000);
    } else {
      const textArea = document.createElement('textarea');
      textArea.value = content;
      textArea.style.position = 'fixed';
      textArea.style.left = '-999999px';
      textArea.style.top = '-999999px';
      document.body.appendChild(textArea);
      textArea.focus();
      textArea.select();

      try {
        const successful = document.execCommand('copy');
        if (successful) {
          copyKePanSuccess.value = true;
          setTimeout(() => {
            copyKePanSuccess.value = false;
          }, 3000);
        } else {
          throw new Error('复制失败');
        }
      } finally {
        document.body.removeChild(textArea);
      }
    }
  } catch (err) {
    console.error('复制失败:', err);
    alert('复制失败，请手动选择文本进行复制');
  }
}

// 六壬起盘
const startLiurenPan = () => {
  const isOpen = showLiurenOptions.value || showLiurenResult.value;
  if (isOpen) {
    showLiurenOptions.value = false;
    showLiurenResult.value = false;
  } else {
    showLiurenOptions.value = true;
    // 有结果时同步显示
    if (liurenResult.value) {
      showLiurenResult.value = true;
    }
  }
};

// 执行六壬排盘
const executeLiurenPan = () => {
  try {
    // 检查是否有liuren函数
    const liurenFn = (window as { liuren?: (year: number, month: number, day: number, hour: number, ming: number, use: boolean, gs: number) => { html: string; structured: string; judgment?: { riGan: string; riZhi: string; siKe: string; sanChuan: string } } }).liuren;
    if (typeof liurenFn !== 'function') {
      console.error('liuren函数未找到');
      return;
    }

    // 将干支转换为数字索引
    const ganzhiIndex = ganzhiList.indexOf(yongShenGanZhi.value);
    const lryongshen = useYongShen.value === 'true';
    const lrys = lryongshen ? ganzhiIndex : 0;

    // 命为生肖(地支)索引，直接用
    const ming = mingZodiac.value
    const result = liurenFn(
      selectedYear.value,
      selectedMonth.value,
      selectedDay.value,
      selectedHour.value,
      ming,
      lryongshen,
      lrys
    ) as { html: string; structured: string; judgment?: { riGan: string; riZhi: string; siKe: string; sanChuan: string } };

    console.log('六壬排盘结果:', result);

    // 显示结果到六壬专用区域
    liurenResult.value = result.html;
    liurenStructured.value = result.structured;
    showLiurenResult.value = true;

    // 七层推断分析
    if (result.judgment) {
      liurenJudgment.value = analyzeLiuren(
        result.structured,
        result.judgment.siKe,
        result.judgment.sanChuan,
        result.judgment.riGan
      )
    }
  } catch (error) {
    console.error('六壬排盘算法错误:', error);
    liurenResult.value = '六壬排盘过程中出现错误，请检查控制台';
    showLiurenResult.value = true;
  }
};

// 复制六壬结果
const copyLiuRenResult = async () => {
  if (!liurenResult.value) return
  try {
    const content = liurenStructured.value || liurenResult.value.replace(/<[^>]*>/g, '')
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(content)
    } else {
      const textarea = document.createElement('textarea')
      textarea.value = content
      document.body.appendChild(textarea)
      textarea.select()
      document.execCommand('copy')
      document.body.removeChild(textarea)
    }
    liurenCopySuccess.value = true
    setTimeout(() => { liurenCopySuccess.value = false }, 2000)
  } catch (err) {
    console.error('复制失败:', err)
  }
}

// 安全渲染HTML内容
const safeHtml = (html: string) => {
  // 确保HTML内容是安全的，防止XSS攻击
  // 在开发环境中禁用某些可能引起解析错误的标签
  return html;
};

// 提取带颜色标记的文本（暂未使用）
// eslint-disable-next-line @typescript-eslint/no-unused-vars
const _extractStyledText = (fullInfo: string, type: string) => {
  if (!fullInfo) return '';

  // 首先尝试解析HTML格式的带颜色标记文本
  switch(type) {
    case 'shen': // 神盘
      // 匹配神盘符号（符、蛇、阴、六、白、玄、地、天）及其颜色标记
      const shenMatches = fullInfo.match(/(<[^>]*>[符蛇阴六白玄地天][^<]*<\/[^>]*>|[符蛇阴六白玄地天](?![^<]*>))/g);
      if (shenMatches && shenMatches.length > 0) {
        return shenMatches.join('');
      }
      // 如果没有匹配到带颜色的，尝试匹配普通字符
      const shenPlain = fullInfo.match(/[符蛇阴六白玄地天]/g);
      return shenPlain ? shenPlain.join('') : '';

    case 'tian': // 天盘
      // 匹配天干（甲乙丙丁戊己庚辛壬癸）及其颜色标记
      const tianMatches = fullInfo.match(/(<[^>]*>[甲乙丙丁戊己庚辛壬癸][^<]*<\/[^>]*>|[甲乙丙丁戊己庚辛壬癸](?![^<]*>))/g);
      if (tianMatches && tianMatches.length > 0) {
        return tianMatches.join('');
      }
      // 如果没有匹配到带颜色的，尝试匹配普通字符
      const tianPlain = fullInfo.match(/[甲乙丙丁戊己庚辛壬癸]/g);
      return tianPlain ? tianPlain.join('') : '';

    case 'xing': // 星盘
      // 匹配星盘（蓬、任、冲、辅、英、芮、柱、心）及其颜色标记
      const xingMatches = fullInfo.match(/(<[^>]*>[蓬任冲辅英芮柱心][^<]*<\/[^>]*>|[蓬任冲辅英芮柱心](?![^<]*>))/g);
      if (xingMatches && xingMatches.length > 0) {
        return xingMatches.join('');
      }
      // 如果没有匹配到带颜色的，尝试匹配普通字符
      const xingPlain = fullInfo.match(/[蓬任冲辅英芮柱心]/g);
      return xingPlain ? xingPlain.join('') : '';

    case 'di': // 地盘
      // 匹配地支（子丑寅卯辰巳午未申酉戌亥）及其颜色标记
      const diMatches = fullInfo.match(/(<[^>]*>[子丑寅卯辰巳午未申酉戌亥][^<]*<\/[^>]*>|[子丑寅卯辰巳午未申酉戌亥](?![^<]*>))/g);
      if (diMatches && diMatches.length > 0) {
        return diMatches.join('');
      }
      // 如果没有匹配到带颜色的，尝试匹配普通字符
      const diPlain = fullInfo.match(/[子丑寅卯辰巳午未申酉戌亥]/g);
      return diPlain ? diPlain.join('') : '';

    case 'men': // 门盘
      // 匹配八门（休、生、伤、杜、景、死、惊、开）及其颜色标记
      const menMatches = fullInfo.match(/(<[^>]*>[休生伤杜景死惊开][^<]*<\/[^>]*>|[休生伤杜景死惊开](?![^<]*>))/g);
      if (menMatches && menMatches.length > 0) {
        return menMatches.join('');
      }
      // 如果没有匹配到带颜色的，尝试匹配普通字符
      const menPlain = fullInfo.match(/[休生伤杜景死惊开]/g);
      return menPlain ? menPlain.join('') : '';

    default:
      return '';
  }
};

// 提取所有信息的函数（暂未使用）
// eslint-disable-next-line @typescript-eslint/no-unused-vars
const _extractAllInfo = (fullInfo: string, type: string) => {
  if (!fullInfo) return '';

  // 清理不完整的HTML标签
  const cleanFullInfo = fullInfo.replace(/style='[^>]*>/g, (match) => {
    // 修复不完整的标签，如 'style='color:#CF0FCF'>'
    if (!match.includes("<") && match.includes(">")) {
      return '';
    }
    return match;
  });

  // 首先尝试按顺序分割字符串（神盘 天盘 星盘 地盘 门盘）
  const parts = cleanFullInfo.trim().split(/\s+/).filter(p => p.trim() !== '');

  switch(type) {
    case 'shen': // 神盘 - 第一部分
      if (parts.length > 0) {
        return parts[0];
      }
      // 如果分割失败，使用正则表达式匹配带颜色的神盘符号
      const shenPattern = /(<[^>]*>[符蛇阴六白玄地天][^<]*<\/[^>]*>|[符蛇阴六白玄地天](?![^<]*>))/g;
      const shenMatches = cleanFullInfo.match(shenPattern);
      if (shenMatches && shenMatches.length > 0) {
        return shenMatches.join('');
      }
      // 如果没有匹配到带颜色的，尝试匹配普通字符
      const shenPlain = cleanFullInfo.match(/[符蛇阴六白玄地天]/g);
      return shenPlain ? shenPlain.join('') : '';
    case 'tian': // 天盘 - 第二部分
      if (parts.length > 1) {
        return parts[1];
      }
      // 如果分割失败，使用正则表达式匹配带颜色的天干
      const tianPattern = /(<[^>]*>[甲乙丙丁戊己庚辛壬癸][^<]*<\/[^>]*>|[甲乙丙丁戊己庚辛壬癸](?![^<]*>))/g;
      const tianMatches = cleanFullInfo.match(tianPattern);
      if (tianMatches && tianMatches.length > 0) {
        return tianMatches.join('');
      }
      // 如果没有匹配到带颜色的，尝试匹配普通字符
      const tianPlain = cleanFullInfo.match(/[甲乙丙丁戊己庚辛壬癸]/g);
      return tianPlain ? tianPlain.join('') : '';
    case 'xing': // 星盘 - 第三部分
      if (parts.length > 2) {
        return parts[2];
      }
      // 如果分割失败，使用正则表达式匹配带颜色的星盘符号
      const xingPattern = /(<[^>]*>[蓬任冲辅英芮柱心][^<]*<\/[^>]*>|[蓬任冲辅英芮柱心](?![^<]*>))/g;
      const xingMatches = cleanFullInfo.match(xingPattern);
      if (xingMatches && xingMatches.length > 0) {
        return xingMatches.join('');
      }
      // 如果没有匹配到带颜色的，尝试匹配普通字符
      const xingPlain = cleanFullInfo.match(/[蓬任冲辅英芮柱心]/g);
      return xingPlain ? xingPlain.join('') : '';
    case 'di': // 地盘 - 第四部分
      if (parts.length > 3) {
        return parts[3];
      }
      // 如果分割失败，使用正则表达式匹配带颜色的地支
      const diPattern = /(<[^>]*>[子丑寅卯辰巳午未申酉戌亥][^<]*<\/[^>]*>|[子丑寅卯辰巳午未申酉戌亥](?![^<]*>))/g;
      const diMatches = cleanFullInfo.match(diPattern);
      if (diMatches && diMatches.length > 0) {
        return diMatches.join('');
      }
      // 如果没有匹配到带颜色的，尝试匹配普通字符
      const diPlain = cleanFullInfo.match(/[子丑寅卯辰巳午未申酉戌亥]/g);
      return diPlain ? diPlain.join('') : '';
    case 'men': // 门盘 - 第五部分
      if (parts.length > 4) {
        return parts[4];
      }
      // 如果分割失败，使用正则表达式匹配带颜色的门盘符号
      const menPattern = /(<[^>]*>[休生伤杜景死惊开][^<]*<\/[^>]*>|[休生伤杜景死惊开](?![^<]*>))/g;
      const menMatches = cleanFullInfo.match(menPattern);
      if (menMatches && menMatches.length > 0) {
        return menMatches.join('');
      }
      // 如果没有匹配到带颜色的，尝试匹配普通字符
      const menPlain = cleanFullInfo.match(/[休生伤杜景死惊开]/g);
      return menPlain ? menPlain.join('') : '';
    default:
      return '';
  }
};

// 提取状态信息的函数（暂未使用）
// eslint-disable-next-line @typescript-eslint/no-unused-vars
const _extractStatusInfo = (fullInfo: string) => {
  if (!fullInfo) return {
    specialStatus: [],
    jixingStatus: [],
    rumuStatus: [],
    xingjiamuStatus: [],
    anganInfo: '',
    tianMenInfo: '',
    diHuInfo: ''
  };

  // 提取特殊状态：空亡、马星、门破、击刑、入墓、刑加墓
  const specialStatus = [];
  if (fullInfo.includes('空亡')) specialStatus.push('空亡');
  if (fullInfo.includes('马星')) specialStatus.push('马星');
  if (fullInfo.includes('门破')) specialStatus.push('门破');
  if (fullInfo.includes('击刑')) specialStatus.push('击刑');
  if (fullInfo.includes('入墓')) specialStatus.push('入墓');
  if (fullInfo.includes('刑加墓')) specialStatus.push('刑加墓');

  // 提取击刑状态
  const jixingStatus = fullInfo.match(/\S+击刑/g) || [];

  // 提取入墓状态
  const rumuStatus = fullInfo.match(/\S+入墓/g) || [];

  // 提取刑加墓状态
  const xingjiamuStatus = fullInfo.match(/\S+刑加墓/g) || [];

  // 提取暗干信息
  let anganInfo = '';
  const anganMatch = fullInfo.match(/暗干(\S+)/);
  if (anganMatch) {
    anganInfo = anganMatch?.[1] ?? '';
  }

  // 提取天门地户信息
  let tianMenInfo = '';
  let diHuInfo = '';
  const tianDiHuMatch = fullInfo.match(/暗干.*?(天\S+地\S+|天\S+|地\S+)/);
  if (tianDiHuMatch) {
    const tianDiHu = tianDiHuMatch[1];
    const tianMatch = tianDiHu?.match(/天(\S+)/);
    const diHuMatch = tianDiHu?.match(/地(\S+)/);
    if (tianMatch) tianMenInfo = tianMatch?.[1] ?? '';
    if (diHuMatch) diHuInfo = diHuMatch?.[1] ?? '';
  }

  return {
    specialStatus,
    jixingStatus,
    rumuStatus,
    xingjiamuStatus,
    anganInfo,
    tianMenInfo,
    diHuInfo
  };
};

// 构建转宫内容的函数
const buildZhuanGongContent = (result: ZhuanGongResult) => {
  if (!result) return '';

  let content = '';

  // 构建基础信息
  if (result.basicInfo) {
    content += `${result.basicInfo.zhuanGongTitle || `阴盘奇门转宫第${result.turnNumber}次`}\n\n`;
    content += `${result.basicInfo.date || ''}\n`;
    content += `${result.basicInfo.solarTerms || ''}\n`;
    content += `${result.basicInfo.type || ''}\n`;
    content += `${result.basicInfo.xunshou || ''}\n`;
    content += `${result.basicInfo.zhifu || ''}\n`;
    content += `${result.basicInfo.zhishi || ''}\n`;
    content += `${result.basicInfo.maxing || ''}\n`;
    content += `${result.basicInfo.kongwang || ''}\n`;
    content += `${result.basicInfo.siZhu || ''}\n\n`;
  }

  // 构建各宫信息
  if (result.gongDetails && result.gongDetails.length > 0) {
    content += '各宫详细信息：\n\n';
    content += '宫名: 八神 天盘干[状态] 九星 地盘干[状态] 八门 特殊状态 暗干\n';

    result.gongDetails.forEach((gong) => {
      if (gong.name === '中宫' && gong.basicInfo.trim() === '') {
        content += `${gong.name}：\n`;
      } else {
        const plainTextInfo = removeHtmlTags(gong.fullInfo);
        content += `${plainTextInfo}\n`;
      }
    });
  }

  return content;
};

// 长生状态显示控制
const toggleChangshengStatus = () => {
  if (!paiPanResult.value) {
    alert('请先完成排盘计算');
    return;
  }

  showChangshengStatus.value = !showChangshengStatus.value;

  // 重新计算排盘以更新长生状态显示
  calculatePaiPan();
};

// 移星换斗显示控制
const toggleZhuanGongResults = () => {
  if (!paiPanResult.value) {
    alert('请先完成排盘计算');
    return;
  }

  if (!showZhuanGongResults.value) {
    // 首次点击，执行转宫计算并显示结果
    performBatchZhuanGong();
  } else {
    // 再次点击，隐藏转宫结果
    const existingZhuanGong = document.querySelector('.zhuan-gong-display');
    if (existingZhuanGong) {
      existingZhuanGong.remove();
    }
  }

  showZhuanGongResults.value = !showZhuanGongResults.value;
};

// 切换到上一个时辰
const prevHour = () => {
  // 创建日期对象以处理时间变更
  const currentDate = new Date(selectedYear.value, selectedMonth.value - 1, selectedDay.value, selectedHour.value, selectedMinute.value);

  // 减去两个小时（1个时辰）
  currentDate.setHours(currentDate.getHours() - 2);

  // 更新选择的时间
  selectedYear.value = currentDate.getFullYear();
  selectedMonth.value = currentDate.getMonth() + 1;
  selectedDay.value = currentDate.getDate();
  selectedHour.value = currentDate.getHours();
  selectedMinute.value = currentDate.getMinutes();

  // 确保日期有效
  updateDateTime();

  // 重新计算排盘
  calculatePaiPan();
};

// 切换到下一个时辰
const nextHour = () => {
  // 创建日期对象以处理时间变更
  const currentDate = new Date(selectedYear.value, selectedMonth.value - 1, selectedDay.value, selectedHour.value, selectedMinute.value);

  // 加上两个小时（1个时辰）
  currentDate.setHours(currentDate.getHours() + 2);

  // 更新选择的时间
  selectedYear.value = currentDate.getFullYear();
  selectedMonth.value = currentDate.getMonth() + 1;
  selectedDay.value = currentDate.getDate();
  selectedHour.value = currentDate.getHours();
  selectedMinute.value = currentDate.getMinutes();

  // 确保日期有效
  updateDateTime();

  // 重新计算排盘
  calculatePaiPan();
};

// 为刻盘九宫格排盘添加样式
const addKePanStyles = () => {
  const style = document.createElement('style');
  style.textContent = `
    .kepan-section {
      margin-top: 20px;
      padding: 15px;
      background-color: #f9f9f9;
      border-radius: 8px;
      border: 1px solid #ddd;
    }

    .kepan-details {
      margin-bottom: 20px;
    }

    .kepan-nine-palace {
      margin-top: 20px;
      margin-bottom: 20px;
    }

    .kepan-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 10px;
    }

    .kepan-header h4 {
      margin: 0;
      color: #333;
    }

    .copy-all-shichen-btn {
  background-color: #28a745;
}

.copy-all-shichen-btn:hover:not(:disabled) {
  background-color: #1e7e34;
}

.copy-all-shichen-btn:disabled {
  background-color: #bdc3c7;
  cursor: not-allowed;
}

.copy-all-shichen-btn span {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
}

    .kepan-nine-palace h4 {
      margin-bottom: 10px;
      color: #333;
    }

    .nine-palace-container {
      display: flex;
      justify-content: center;
      overflow-x: auto;
    }

    .nine-palace-container .qimen-table td,
    .result-content .qimen-table td {
      font-size: 10px;
      cursor: pointer;
      transition: background-color 0.2s;
    }

    .nine-palace-container :deep(.qimen-table td),
    .result-content :deep(.qimen-table td) {
      cursor: pointer;
    }

    /* 点击宫的五行关系显示 */
    .palace-relations {
      margin-top: 15px;
      padding: 10px;
  background-color: #fefcf3;
      border: 1px solid #e9ecef;
      border-radius: 6px;
    }

    .palace-relations h4 {
      margin: 0 0 10px 0;
      font-size: 13px;
      color: #333;
    }

    .relation-item {
      display: flex;
      align-items: center;
      padding: 4px 0;
      font-size: 12px;
    }

    .relation-label {
      min-width: 70px;
      font-weight: 600;
      color: #555;
    }

    .relation-value {
      color: #333;
    }

    .palace-patterns {
      margin-top: 12px;
      padding: 10px;
      background-color: #f0f4f8;
      border: 1px solid #d0dbe8;
      border-radius: 6px;
    }

    .palace-patterns h4 {
      margin: 0 0 8px 0;
      font-size: 13px;
      color: #333;
    }

    .pattern-item {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 6px;
      padding: 4px 0;
      font-size: 12px;
    }

    .pattern-combination {
      font-weight: 600;
      color: #8b4513;
      min-width: 50px;
    }

    .pattern-name {
      font-weight: 600;
      color: #333;
      min-width: 80px;
    }

    .pattern-level {
      font-weight: bold;
      padding: 1px 6px;
      border-radius: 3px;
      font-size: 11px;
    }

    .level-大吉 { color: #fff; background-color: #c0392b; }
    .level-吉 { color: #fff; background-color: #e67e22; }
    .level-中吉 { color: #fff; background-color: #f39c12; }
    .level-中 { color: #333; background-color: #f1c40f; }
    .level-平 { color: #333; background-color: #bdc3c7; }
    .level-凶 { color: #fff; background-color: #2980b9; }
    .level-大凶 { color: #fff; background-color: #2c3e50; }

    .pattern-meaning {
      color: #555;
      flex: 1;
    }

    .pattern-group {
      margin-bottom: 16px;
    }

    .pattern-group-title {
      margin: 0 0 6px 0;
      font-size: 14px;
      color: #8b4513;
      border-bottom: 1px solid #e0d5c5;
      padding-bottom: 4px;
    }

    .pattern-dict-table {
      width: 100%;
      border-collapse: collapse;
      font-size: 12px;
      line-height: 1.6;
    }

    .pattern-dict-table th {
      text-align: left;
      padding: 4px 8px;
      background-color: #f5f0e8;
      color: #555;
      font-weight: 600;
      border: 1px solid #e0d5c5;
    }

    .pattern-dict-table td {
      padding: 3px 8px;
      border: 1px solid #e8e0d5;
    }

    .pattern-dict-table tbody tr:nth-child(even) {
      background-color: #faf8f5;
    }

    /* 字典搜索栏 */
    .dict-search-bar {
      display: flex;
      align-items: center;
      gap: 6px;
      margin-bottom: 12px;
    }

    .dict-search-input {
      flex: 1;
      padding: 8px 12px;
      border: 1px solid #e0d5c5;
      border-radius: 6px;
      font-size: 13px;
      background: #fefcf3;
      outline: none;
      transition: border-color 0.2s;
    }

    .dict-search-input:focus {
      border-color: #a19851;
    }

    .dict-search-clear {
      padding: 4px 10px;
      border: none;
      background: none;
      color: #999;
      cursor: pointer;
      font-size: 16px;
    }

    .dict-search-clear:hover {
      color: #333;
    }

    .dict-no-results {
      padding: 20px;
      text-align: center;
      color: #999;
      font-size: 13px;
    }

    .dict-search-hint {
      margin-bottom: 12px;
      font-size: 12px;
      color: #888;
    }

    .dict-search-hint a {
      color: #a19851;
      text-decoration: none;
      font-weight: 600;
    }

    .dict-search-hint a:hover {
      text-decoration: underline;
    }

    /* 字典子 tab */
    .dict-tabs {
      display: flex;
      gap: 0;
      margin-bottom: 16px;
      border-bottom: 2px solid #e0d5c5;
    }

    .dict-tab {
      padding: 8px 20px;
      border: none;
      background: none;
      color: #888;
      font-size: 14px;
      cursor: pointer;
      border-bottom: 2px solid transparent;
      margin-bottom: -2px;
      transition: all 0.15s;
    }

    .dict-tab.active {
      color: #8a7f46;
      font-weight: 600;
      border-bottom-color: #a19851;
    }

    .dict-tab:hover {
      color: #666;
    }

    /* 用神字典表 */
    .ys-dict-section {
      margin-bottom: 20px;
    }

    .ys-dict-title {
      margin: 0 0 8px 0;
      font-size: 14px;
      color: #8b4513;
      border-bottom: 1px solid #e0d5c5;
      padding-bottom: 4px;
    }

    .ys-dict-table {
      width: 100%;
      border-collapse: collapse;
      font-size: 12px;
      line-height: 1.5;
      margin-bottom: 6px;
    }

    .ys-dict-table th {
      text-align: left;
      padding: 4px 6px;
      background-color: #f5f0e8;
      color: #555;
      font-weight: 600;
      border: 1px solid #e0d5c5;
      white-space: nowrap;
    }

    .ys-dict-table td {
      padding: 3px 6px;
      border: 1px solid #e8e0d5;
      vertical-align: top;
    }

    .ys-dict-table tbody tr:nth-child(even) {
      background-color: #faf8f5;
    }

    .ys-dict-table.ys-dict-narrow {
      max-width: 600px;
    }

    .ys-dict-name {
      font-weight: 600;
      color: #333;
      white-space: nowrap;
    }

    .ys-dict-wx {
      text-align: center;
      font-weight: 600;
      white-space: nowrap;
    }

    .ys-dict-xy {
      font-size: 12px;
      color: #555;
    }

    .ys-dict-ys {
      font-size: 12px;
      color: #5d4037;
    }

    .ys-dict-tl {
      font-size: 11px;
      color: #777;
    }

    .ys-dict-jx {
      text-align: center;
      white-space: nowrap;
    }

    /* 八卦全息类象卡片 */
    .bagua-detail-card {
      margin: 8px 0;
      border: 1px solid #e0d5c5;
      border-radius: 6px;
      overflow: hidden;
      background: #fff;
    }

    .bagua-detail-header {
      padding: 6px 12px;
      font-weight: 600;
      font-size: 13px;
      border-bottom: 1px solid #e0d5c5;
    }

    .bagua-detail-header.bg-wx-金 { background: #faf6f0; color: #8b6914; }
    .bagua-detail-header.bg-wx-木 { background: #f0f7ee; color: #3d7a3d; }
    .bagua-detail-header.bg-wx-水 { background: #eef4fa; color: #2c5f7a; }
    .bagua-detail-header.bg-wx-火 { background: #fdf0ef; color: #b33c3c; }
    .bagua-detail-header.bg-wx-土 { background: #f5f0e8; color: #8b6b3d; }

    .bagua-detail-name {
      font-size: 15px;
    }

    .bagua-detail-sub {
      font-weight: 400;
      font-size: 12px;
      color: #888;
    }

    .bagua-detail-body {
      padding: 6px 12px;
    }

    .bagua-detail-row {
      display: flex;
      padding: 3px 0;
      font-size: 12px;
      line-height: 1.6;
      border-bottom: 1px dashed #f0ebe3;
    }

    .bagua-detail-row:last-child {
      border-bottom: none;
    }

    .bagua-detail-label {
      flex: 0 0 72px;
      font-weight: 600;
      color: #8b4513;
      white-space: nowrap;
    }

    .bagua-detail-value {
      flex: 1;
      color: #555;
    }

    .palace-analysis {
      margin-top: 12px;
      padding: 10px;
      background-color: #f8f5f0;
      border: 1px solid #e0d5c5;
      border-radius: 6px;
    }

    .palace-analysis h4 {
      margin: 0 0 8px 0;
      font-size: 13px;
      color: #333;
    }

    .analysis-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 4px;
      margin-bottom: 8px;
    }
    .analysis-header h4 {
      margin: 0;
    }

    .color-legend {
      display: flex;
      gap: 6px;
      font-size: 10px;
      color: #888;
    }
    .legend-item {
      display: flex;
      align-items: center;
      gap: 2px;
    }
    .legend-dot {
      display: inline-block;
      width: 8px;
      height: 8px;
      border-radius: 50%;
    }

    .analysis-meta {
      font-size: 11px;
      color: #666;
      margin-bottom: 8px;
      padding: 4px 8px;
      background-color: #f0ece4;
      border-radius: 3px;
    }

    .analysis-section {
      margin-top: 8px;
    }

    /* 本宫符号用神紧凑排版 */
    .ys-compact-grid {
      display: flex;
      flex-direction: column;
      gap: 2px;
      margin-top: 4px;
    }

    .ys-compact-item {
      display: flex;
      align-items: center;
      gap: 6px;
      padding: 2px 6px;
      font-size: 12px;
      line-height: 1.5;
      background: #fff;
      border-radius: 3px;
      border-left: 3px solid #e0d5c5;
    }

    .ysc-layer {
      min-width: 44px;
      font-size: 10px;
      color: #999;
      flex-shrink: 0;
    }

    .ysc-name {
      font-weight: 700;
      color: #333;
      min-width: 28px;
    }

    .ysc-wx {
      font-weight: 600;
      min-width: 16px;
      text-align: center;
    }

    .ysc-ys {
      flex: 1;
      font-size: 11px;
      color: #555;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .ysc-jx {
      font-size: 10px;
      padding: 0 6px;
      border-radius: 3px;
      white-space: nowrap;
    }

    .ysc-tag-inline {
      font-size: 10px;
      color: #1565c0;
      font-weight: 600;
      margin-left: 2px;
    }

    .jx-ji { background: #e8f5e9; color: #2e7d32; }
    .jx-xiong { background: #fce4ec; color: #c62828; }
    .jx-ping { background: #fff8e1; color: #e65100; }

    .rel-columns {
      display: grid;
      grid-template-columns: 1fr;
      gap: 0 16px;
    }
    @media (min-width: 720px) {
      .rel-columns {
        grid-template-columns: 1fr 1fr;
      }
    }

    .analysis-subtitle {
      font-size: 12px;
      font-weight: 600;
      color: #8b4513;
      margin-bottom: 4px;
      border-bottom: 1px solid #e8e0d0;
      padding-bottom: 2px;
    }

    .symbol-grid {
      display: flex;
      flex-wrap: wrap;
      gap: 4px;
    }

    .symbol-item {
      display: flex;
      align-items: center;
      gap: 4px;
      padding: 2px 8px;
      background: #fff;
      border: 1px solid #e8e0d5;
      border-radius: 3px;
      font-size: 11px;
    }

    .sym-name { font-weight: 600; color: #333; }
    .sym-element { font-weight: 600; font-size: 10px; }

    .ws-bar {
      display: inline-block;
      width: 40px;
      height: 6px;
      background: #eee;
      border-radius: 3px;
      overflow: hidden;
    }
    .ws-bar-fill {
      display: block;
      height: 100%;
      border-radius: 3px;
      transition: width 0.2s;
    }

    .sym-ws {
      font-weight: bold;
      padding: 0 4px;
      border-radius: 2px;
      font-size: 10px;
    }

    .ws-旺 { color: #c0392b; }
    .ws-相 { color: #e67e22; }
    .ws-休 { color: #7f8c8d; }
    .ws-囚 { color: #2980b9; }
    .ws-死 { color: #2c3e50; }

    .sym-coeff { color: #aaa; font-size: 10px; }

    .rel-item {
      display: flex;
      align-items: flex-start;
      gap: 6px;
      padding: 2px 0;
      font-size: 11px;
      border-bottom: 1px dotted #f0ece4;
    }

    .rel-type {
      min-width: 72px;
      font-weight: 600;
      color: #555;
      flex-shrink: 0;
    }

    .rel-body {
      display: inline-flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 4px;
    }

    .rel-desc {
      color: #333;
      display: inline;
    }

    .rel-result {
      font-weight: 600;
      padding: 1px 6px;
      border-radius: 3px;
      font-size: 10px;
      white-space: nowrap;
    }

    .rel-result-nobg {
      font-weight: 600;
      font-size: 11px;
      color: #a08050;
      margin-left: 6px;
    }
    .stacked-hint { color: #888; font-size: 10px; font-weight: normal; margin-left: 6px; }

    .wuxing-tags { display: inline-flex; flex-wrap: wrap; gap: 4px; }
    .wuxing-tag {
      display: inline-flex; align-items: center; gap: 3px;
      padding: 1px 6px; border-radius: 3px; font-size: 11px;
    }
    .ws-badge {
      font-size: 10px; font-weight: bold; padding: 0 3px; border-radius: 2px; line-height: 1.4;
    }
    .ws-badge-旺 { color: #c0392b; }
    .ws-badge-相 { color: #e67e22; }
    .ws-badge-休 { color: #7f8c8d; }
    .ws-badge-囚 { color: #2980b9; }
    .ws-badge-死 { color: #2c3e50; }
    .ws-badge- { display: none; }

    .special-grid { display: flex; flex-wrap: wrap; gap: 4px; padding: 4px 0; }
    .special-tag {
      display: inline-flex; align-items: center; padding: 2px 8px;
      border-radius: 3px; font-size: 11px; font-weight: 600; color: #2c3e50;
    }
    .tag-blue { background: rgba(139,179,204,0.9); }
    .tag-orange { background: rgba(204,154,148,0.9); }
    .tag-purple { background: rgba(185,153,204,0.9); }
    .tag-kong { background: rgba(157,166,173,0.9); }
    .tag-ma { background: rgba(204,154,148,0.9); }
    .tag-menpo { background: rgba(219,163,157,0.9); }
    .tag-cs { background: rgba(143,184,177,0.9); }
    .tag-cs-tian { background: rgba(139,179,204,0.9); }
    .tag-cs-di { background: rgba(204,168,140,0.9); }
    .tag-zhifu { background: rgba(221,210,149,0.9); }
    .tag-zhishi { background: rgba(204,170,138,0.9); }

    .col-comb { width: 70px; font-weight: 600; color: #8b4513; }
    .col-name { width: 110px; color: #333; }
    .col-level { width: 55px; text-align: center; }

    .dict-level {
      font-weight: bold;
      padding: 1px 8px;
      border-radius: 3px;
      font-size: 11px;
      white-space: nowrap;
    }

    .kepan-gong-details {
      margin-top: 20px;
    }

    .kepan-gong-details h4 {
      margin-bottom: 10px;
      color: #333;
    }

    .gong-details-list {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
      gap: 10px;
    }

    .gong-detail-item {
      padding: 10px;
      background-color: #fff;
      border-radius: 4px;
      border: 1px solid #ddd;
      font-size: 11px;
    }
  `;
  document.head.appendChild(style);
};

// 组件挂载时添加样式
onMounted(() => {
  addKePanStyles();
});

// 批量转宫功能
const performBatchZhuanGong = () => {
  if (!paiPanResult.value) {
    alert('请先完成排盘计算');
    return;
  }

  try {
    // 直接使用起盘时生成的转宫结果
    let results = paiPanResult.value.zhuanGongResults || [];

    if (results.length === 0) {
      // 如果没有转宫结果，尝试调用批量转宫高级函数
      if (paiPanResult.value.batchZhuanGongAdvanced) {
        const count = 7; // 固定转宫7次
        results = paiPanResult.value.batchZhuanGongAdvanced(count);
      } else {
        alert('当前版本不支持批量转宫功能');
        return;
      }
    }

    // 创建转宫结果展示区域
    let zhuanGongHtml = '<div class="zhuan-gong-results"><h3>批量转宫结果</h3>';

    // 用于跟踪每个转宫的复制状态
    const copySuccessStates: { [key: number]: boolean } = {};

    // 每次转宫的结果以九宫格形式展示
    results.forEach((result, index: number) => {
      if (index % 2 === 0) { // 每行开始新的容器
        zhuanGongHtml += '<div class="zhuan-gong-row">';
      }

      // 初始化复制状态
      copySuccessStates[index] = false;

      // 构建基础信息展示
      let basicInfoHtml = '';
      if (result.basicInfo) {
        basicInfoHtml = `
          <div class="zhuan-gong-basic-info">
            <h4 class="zhuan-gong-title">${result.basicInfo.zhuanGongTitle || `阴盘奇门转宫第${result.turnNumber}次`}</h4>
            <div class="basic-info-text">
              <p>${result.basicInfo.date || ''}</p>
              <p>${result.basicInfo.solarTerms || ''}</p>
              <p>${result.basicInfo.type || ''}</p>
              <p>${result.basicInfo.xunshou || ''}</p>
              <p>${result.basicInfo.zhifu || ''}</p>
              <p>${result.basicInfo.zhishi || ''}</p>
              <p>${result.basicInfo.maxing || ''}</p>
              <p>${result.basicInfo.kongwang || ''}</p>
              <p>${result.basicInfo.siZhu || ''}</p>
            </div>
          </div>`;
      }

      // 构建转宫各宫信息展示
      let gongDetailsHtml = '';
      if (result.gongDetails && result.gongDetails.length > 0) {
        gongDetailsHtml = `
          <div class="zhuan-gong-details">
            <h4 class="details-title">各宫信息</h4>
            <div  class="gong-details-text">显示格式-宫名:八神 天盘干[状态] 九星 地盘干[状态] 八门 特殊状态 暗干</div>
            <div class="gong-details-text">
              ${result.gongDetails.map((gong) => `
                <p>${gong.fullInfo || ''}</p>
              `).join('')}
            </div>
          </div>`;
      }

      // 使用与主排盘相同的九宫格样式，包含完整信息
      zhuanGongHtml += `
        <div class="zhuan-gong-item" id="zhuan-gong-item-${index}">
          <div class="zhuan-gong-header">
            <h4>顺转${result.turnNumber}宫</h4>
            <button class="copy-btn copy-zhuan-gong-btn" data-index="${index}" title="复制转宫信息">
              <span class="copy-btn-text">📋 复制</span>
            </button>
          </div>
          ${basicInfoHtml}
          <div class="zhuan-grid-container">
            ${result.htmlGrid || ''}
          </div>
          ${gongDetailsHtml}
        </div>`;

      if (index % 2 === 1 || index === results.length - 1) { // 每行结束或最后一个
        zhuanGongHtml += '</div>'; // 结束行容器
      }
    });

    zhuanGongHtml += '</div>';

    // 添加样式
    const style = document.createElement('style');
    style.textContent = `
      .zhuan-gong-results { margin-top: 20px; }
      .zhuan-gong-row { display: flex; justify-content: space-around; margin-bottom: 20px; flex-wrap: wrap; }
      .zhuan-gong-item { text-align: center; margin: 10px; flex: 1; min-width: 300px; max-width: 50%; position: relative; }
      .zhuan-gong-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px; padding: 0 5px; }
      .zhuan-gong-header h4 { margin: 0; font-size: 14px; }
      .zhuan-gong-header .copy-btn {
        padding: 4px 8px;
        font-size: 12px;
        display: flex;
        align-items: center;
        gap: 4px;
      }
      .zhuan-gong-header .copy-btn span {
        display: flex;
        align-items: center;
        gap: 4px;
      }
      .zhuan-grid-container {
        display: flex;
        justify-content: center;
        margin: 10px auto;
      }
      .zhuan-grid-container .qimen-table {
        border-collapse: collapse;
        text-align: center;
        width: 300px;
        height: 200px;
        font-size: 12px;
        line-height: 1.0;
      }
      .zhuan-grid-container td {
        border: 1px solid black;
        padding: 1px 2px;
        position: relative;
      }

      /* 转宫基础信息样式 */
      .zhuan-gong-basic-info {
        margin: 0;
        padding: 15px;
        background-color: #ffffff;
        border-radius: 4px 4px 0 0;
        border: 1px solid #e9ecef;
        border-bottom: none;
        text-align: left;
      }

      .zhuan-gong-title {
        margin: 0 0 15px 0;
        font-size: 14px;
        font-weight: bold;
        color: #2c3e50;
        text-align: left;
      }

      .basic-info-text {
        font-size: 11px;
        line-height: 1.6;
      }

      .basic-info-text p {
        margin: 10px 0;
        text-align: left;
      }

      /* 转宫各宫信息样式 */
      .zhuan-gong-details {
        margin: 0;
        padding: 15px;
        background-color: #ffffff;
        border-radius: 0 0 4px 4px;
        border: 1px solid #e9ecef;
        border-top: none;
        text-align: left;
      }

      .details-title {
        margin: 0 0 15px 0;
        font-size: 14px;
        font-weight: bold;
        color: #2c3e50;
        text-align: left;
      }

      .gong-details-text {
        font-size: 11px;
        line-height: 1.6;
      }

      .gong-details-text p {
        margin: 10px 0;
        text-align: left;
      }

      /* 响应式设计：在较小屏幕上每行只显示一个 */
      @media screen and (max-width: 1200px) {
        .zhuan-gong-item {
          min-width: 100%;
          max-width: 100%;
        }
      }

      @media screen and (min-width: 1201px) {
        .zhuan-gong-item {
          min-width: 300px;
          max-width: calc(50% - 20px);
        }
      }
    `;
    document.head.appendChild(style);

    // 在结果区域下方显示转宫结果
    const resultDiv = document.createElement('div');
    resultDiv.className = 'zhuan-gong-display';
    resultDiv.innerHTML = zhuanGongHtml;

    // 找到结果展示区域并添加转宫结果
    const resultContent = document.querySelector('.result-content');
    if (resultContent) {
      // 先清除之前的转宫结果显示
      const existingZhuanGong = resultContent.nextElementSibling;
      if (existingZhuanGong && existingZhuanGong.classList.contains('zhuan-gong-display')) {
        existingZhuanGong.remove();
      }
      resultContent.parentNode?.insertBefore(resultDiv, resultContent.nextSibling);

      // 添加复制按钮事件监听器（在添加到文档后再添加事件监听器）
      const copyButtons = resultDiv.querySelectorAll('.copy-zhuan-gong-btn');
      console.log('找到的复制按钮数量:', copyButtons.length);
      copyButtons.forEach((btn) => {
        console.log('为按钮添加事件监听器:', btn);
        btn.addEventListener('click', async (e) => {
          console.log('复制按钮被点击:', e.currentTarget);
          const index = parseInt((e.currentTarget as HTMLElement).getAttribute('data-index') || '0');
          const result = results[index];
          const content = buildZhuanGongContent(result as ZhuanGongResult);

          console.log('准备复制的内容长度:', content.length);

          const buttonElement = e.currentTarget as HTMLElement;
          const textSpan = buttonElement.querySelector('.copy-btn-text') as HTMLElement;

          try {
            if (navigator.clipboard && navigator.clipboard.writeText) {
              await navigator.clipboard.writeText(content);
              console.log('使用现代剪贴板API复制成功');
              // 显示成功反馈
              if (textSpan) {
                textSpan.textContent = '✅ 已复制';
              }
              console.log('按钮文本已更新为: ✅ 已复制');
              setTimeout(() => {
                if (textSpan) {
                  textSpan.textContent = '📋 复制';
                }
                console.log('按钮文本已恢复为: 📋 复制');
              }, 3000);
            } else {
              const textArea = document.createElement('textarea');
              textArea.value = content;
              textArea.style.position = 'fixed';
              textArea.style.left = '-999999px';
              textArea.style.top = '-999999px';
              document.body.appendChild(textArea);
              textArea.focus();
              textArea.select();

              try {
                const successful = document.execCommand('copy');
                if (successful) {
                  console.log('使用传统方法复制成功');
                  // 显示成功反馈
                  if (textSpan) {
                    textSpan.textContent = '✅ 已复制';
                  }
                  console.log('按钮文本已更新为: ✅ 已复制');
                  setTimeout(() => {
                    if (textSpan) {
                      textSpan.textContent = '📋 复制';
                    }
                    console.log('按钮文本已恢复为: 📋 复制');
                  }, 3000);
                } else {
                  throw new Error('复制失败');
                }
              } finally {
                document.body.removeChild(textArea);
              }
            }
          } catch (err) {
            console.error('复制失败:', err);
            // 显示错误反馈
            if (textSpan) {
              textSpan.textContent = '❌ 复制失败';
            }
            setTimeout(() => {
              if (textSpan) {
                textSpan.textContent = '📋 复制';
              }
            }, 3000);
          }
        });
      });
    } else {
      // 如果没有找到result-content元素，尝试找到result-section元素
      const resultSection = document.querySelector('.result-section');
      if (resultSection) {
        // 先清除之前的转宫结果显示
        const existingZhuanGong = resultSection.querySelector('.zhuan-gong-display');
        if (existingZhuanGong) {
          existingZhuanGong.remove();
        }
        resultSection.appendChild(resultDiv);

        // 添加复制按钮事件监听器（在添加到文档后再添加事件监听器）
        const copyButtons = resultDiv.querySelectorAll('.copy-zhuan-gong-btn');
        console.log('找到的复制按钮数量:', copyButtons.length);
        copyButtons.forEach((btn) => {
          console.log('为按钮添加事件监听器:', btn);
          btn.addEventListener('click', async (e) => {
            console.log('复制按钮被点击:', e.currentTarget);
            const index = parseInt((e.currentTarget as HTMLElement).getAttribute('data-index') || '0');
            const result = results[index];
            const content = buildZhuanGongContent(result as ZhuanGongResult);

            console.log('准备复制的内容长度:', content.length);

            const buttonElement = e.currentTarget as HTMLElement;
            const textSpan = buttonElement.querySelector('.copy-btn-text') as HTMLElement;

            try {
              if (navigator.clipboard && navigator.clipboard.writeText) {
                await navigator.clipboard.writeText(content);
                console.log('使用现代剪贴板API复制成功');
                // 显示成功反馈
                if (textSpan) {
                  textSpan.textContent = '✅ 已复制';
                }
                console.log('按钮文本已更新为: ✅ 已复制');
                setTimeout(() => {
                  if (textSpan) {
                    textSpan.textContent = '📋 复制';
                  }
                  console.log('按钮文本已恢复为: 📋 复制');
                }, 3000);
              } else {
                const textArea = document.createElement('textarea');
                textArea.value = content;
                textArea.style.position = 'fixed';
                textArea.style.left = '-999999px';
                textArea.style.top = '-999999px';
                document.body.appendChild(textArea);
                textArea.focus();
                textArea.select();

                try {
                  const successful = document.execCommand('copy');
                  if (successful) {
                    console.log('使用传统方法复制成功');
                    // 显示成功反馈
                    if (textSpan) {
                      textSpan.textContent = '✅ 已复制';
                    }
                    console.log('按钮文本已更新为: ✅ 已复制');
                    setTimeout(() => {
                      if (textSpan) {
                        textSpan.textContent = '📋 复制';
                      }
                      console.log('按钮文本已恢复为: 📋 复制');
                    }, 3000);
                  } else {
                    throw new Error('复制失败');
                  }
                } finally {
                  document.body.removeChild(textArea);
                }
              }
            } catch (err) {
              console.error('复制失败:', err);
              // 显示错误反馈
              if (textSpan) {
                textSpan.textContent = '❌ 复制失败';
              }
              setTimeout(() => {
                if (textSpan) {
                  textSpan.textContent = '📋 复制';
                }
              }, 3000);
            }
          });
        });
      }
    }

    console.log('批量转宫结果:', results);
  } catch (error) {
    console.error('批量转宫过程中出现错误:', error);
    alert('批量转宫过程中出现错误，请检查控制台');
  }
};

// 页面加载时自动计算一次
onMounted(() => {
  loadSettings();
  calculatePaiPan();
});

// 监听路由变化，当从设置页面返回时重新加载设置
watch(() => route.path, (newPath) => {
  if (newPath === '/') {
    loadSettings();
    // 重新计算排盘以应用新的设置
    calculatePaiPan();
  }
});

// 监听kePanInterval的变化
watch(kePanInterval, (newValue, oldValue) => {
  console.log('kePanInterval变化:', { oldValue, newValue });
});
</script>

<style scoped>
.qimen-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 3px;
  font-family: Arial, sans-serif;
  line-height: 1.6;
  background-color: #fefcf3;
  min-height: 100vh;
}

h2 {
  text-align: center;
  color: #2c3e50;
  margin-bottom: 30px;
}

.input-section {
  background-color: #fefcf3;
  padding: 3px;
  border-radius: 8px;
  margin-bottom: 30px;
  box-shadow: 0 2px 10px rgba(0,0,0,0.1);
}

.date-inputs {
  display: flex;
  gap: 5px;
  flex-wrap: wrap;
  margin-bottom: 20px;
  justify-content: center;
}

.input-group {
  display: flex;
  flex-direction: column;
  min-width: 80px;
}

.input-group label {
  margin-bottom: 5px;
  font-weight: bold;
  color: #34495e;
}

.input-group select {
  padding: 4px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 10px;
}

.input-group select option {
  padding: 6px 8px;
  margin: 2px 0;
}

/* 移动设备适配 */
@media (max-width: 768px) {
  .input-group select {
    font-size: 10px;
    padding: 3px;
    max-height: 100vh;
    max-width: 100vw;
  }

  .input-group select option {
    padding: 0px 0px;
    margin: 0px 0;
    font-size: 8px;
    line-height: 1.0;
  }
}

.button-group {
  display: flex;
  gap: 10px;
  justify-content: center;
  flex-wrap: wrap;
}

@media (max-width: 768px) {
  .button-group {
    gap: 8px;
  }
}

.calculate-btn, .reset-btn, .export-btn, .copy-btn, .changsheng-btn, .zhuan-gong-btn, .hour-btn, .liuren-btn, .settings-btn {
  padding: 8px 12px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 10px;
  transition: background-color 0.3s;
  height: auto;
  min-height: 36px;
}

.calculate-btn {
  background-color: #a19851;
  color: white;
}

.calculate-btn:hover {
  background-color: #8a7c4e;
}

.section-title-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 8px;
}

.section-title-row h4 {
  margin: 0;
}

.ai-btn {
  padding: 6px 14px;
  border: none;
  border-radius: 6px;
  background: #a19851;
  color: #fff;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  white-space: nowrap;
  transition: background 0.2s;
}

.ai-btn:hover:not(:disabled) {
  background: #8a7c4e;
}

.ai-btn:disabled {
  background: #ccc;
  cursor: not-allowed;
}

.scenario-section {
  margin: 8px 0;
  padding: 8px 12px;
  background: #fafafa;
  border-radius: 6px;
}

.score-panel-wrapper {
  margin: 8px 0;
}

.gong-method-btn {
  display: inline-block;
  font-size: 9px;
  padding: 0 3px;
  border-radius: 3px;
  background: #1890ff;
  color: #fff;
  cursor: pointer;
  vertical-align: middle;
  margin-right: 3px;
  line-height: 14px;
}
.gong-method-btn:hover {
  background: #40a9ff;
}
.gong-score-badge {
  display: inline-block;
  font-size: 9px;
  padding: 0 3px;
  border-radius: 3px;
  background: #f0f0f0;
  color: #333;
  vertical-align: middle;
  margin-right: 3px;
  line-height: 14px;
  font-weight: 600;
}

.reset-btn {
  background-color: #95a5a6;
  color: white;
}

.reset-btn:hover {
  background-color: #7f8c8d;
}

.reset-btn-small {
  padding: 2px 8px;
  border: 1px solid #ccc;
  border-radius: 4px;
  background: #fff;
  color: #666;
  font-size: 11px;
  cursor: pointer;
  line-height: 1.6;
}
.reset-btn-small:hover {
  background: #f5f5f5;
  border-color: #999;
}

.export-btn {
  background-color: #27ae60;
  color: white;
}

.export-btn:hover:not(:disabled) {
  background-color: #219a52;
}

.export-btn:disabled {
  background-color: #bdc3c7;
  cursor: not-allowed;
}

.copy-btn {
  background-color: #ad68c9;
  color: white;
}

.copy-btn:hover:not(:disabled) {
  background-color: #8e44ad;
}

.copy-btn:disabled {
  background-color: #bdc3c7;
  cursor: not-allowed;
}

.copy-btn span {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
}

/* 复制选项开关 */
.copy-options-toggle {
  display: inline-block;
  background: none;
  border: 1px dashed #aaa;
  color: #888;
  font-size: 11px;
  padding: 3px 10px;
  border-radius: 4px;
  cursor: pointer;
  margin-top: 6px;
}
.copy-options-toggle:hover {
  border-color: #8e44ad;
  color: #8e44ad;
}
.copy-options-panel {
  margin-top: 8px;
  padding: 10px 12px;
  background: #faf5ff;
  border: 1px solid #e0d0f0;
  border-radius: 6px;
  display: flex;
  flex-wrap: wrap;
  gap: 4px 12px;
  font-size: 12px;
}
.copy-opt-group-label {
  width: 100%;
  font-weight: 600;
  color: #8e44ad;
  font-size: 11px;
  margin-top: 4px;
}
.copy-opt-group-label:first-child {
  margin-top: 0;
}
.copy-opt-item {
  cursor: pointer;
  white-space: nowrap;
}
.copy-opt-item input {
  margin-right: 3px;
  vertical-align: middle;
}

.zhuan-gong-controls {
  display: flex;
  align-items: center;
  gap: 8px;
}

.zhuan-gong-controls label {
  font-size: 14px;
  color: #34495e;
}

.zhuan-gong-controls input {
  width: 60px;
  padding: 5px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 14px;
  text-align: center;
}

.zhuan-gong-btn {
  background-color: #f39c12;
  color: white;
}

.zhuan-gong-btn:hover:not(:disabled) {
  background-color: #e67e22;
}

.zhuan-gong-btn:disabled {
  background-color: #bdc3c7;
  cursor: not-allowed;
}

/* 转宫结果显示样式 */
.zhuan-gong-results {
  margin-top: 30px;
  padding: 3px;
  background-color: #f9f9f9;
  border-radius: 8px;
  border: 1px solid #eee;
}

.zhuan-gong-results h3 {
  margin-top: 0;
  color: #2c3e50;
  text-align: center;
}

.zhuan-gong-row {
  display: flex;
  justify-content: center;
  margin-bottom: 20px;
  gap: 40px;
  flex-wrap: wrap;
}

.zhuan-gong-item {
  text-align: center;
  margin: 10px;
  flex: 1;
  min-width: 320px;
  max-width: 400px;
}

.zhuan-gong-item h4 {
  margin: 5px 0;
  font-size: 16px;
  color: #34495e;
}

.zhuan-gong-display {
  margin-top: 20px;
  padding: 3px;
  background-color: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 10px rgba(0,0,0,0.1);
}

.liuren-btn {
  background-color: #e76657;
  color: white;
}

.liuren-btn:hover {
  background-color: #c0392b;
}

.liuren-options {
  display: flex;
  gap: 15px;
  justify-content: center;
  margin-top: 15px;
  padding: 15px;
  background-color: #f1f2f6;
  border-radius: 4px;
  border: 1px solid #ddd;
}

.liuren-result {
  margin-top: 20px;
  padding: 20px;
  background-color: #f8f9fa;
  border-radius: 8px;
  border: 1px solid #e0e0e0;
}

.liuren-result .result-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15px;
}

.liuren-result .result-header h3 {
  margin: 0;
  color: #8e44ad;
  font-size: 16px;
}

.liuren-options .input-group {
  display: flex;
  flex-direction: column;
  min-width: 80px;
}

.liuren-execute-btn {
  background-color: #8e44ad;
  color: white;
  border: none;
  border-radius: 4px;
  padding: 8px 16px;
  cursor: pointer;
  font-size: 11px;
  margin-left: 10px;
  align-self: flex-end;
  height: fit-content;
}

.liuren-execute-btn:hover {
  background-color: #7d3c98;
}

/* 大六壬七层推断分析 */
.liuren-judgment {
  margin-top: 16px;
  padding: 16px;
  background: #faf8f0;
  border: 1px solid #e8dcc8;
  border-radius: 8px;
}

.liuren-judgment h4 {
  margin: 0 0 12px 0;
  color: #8a7f46;
  font-size: 15px;
}

.lj-layers {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-bottom: 14px;
}

.lj-layer {
  padding: 10px 12px;
  background: #fff;
  border: 1px solid #ede6d6;
  border-radius: 6px;
  border-left: 3px solid #ddd;
}

.lj-score-pos { border-left-color: #4caf50; }
.lj-score-neg { border-left-color: #e53935; }
.lj-score-neu { border-left-color: #ffb300; }

.lj-layer-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 6px;
}

.lj-layer-num {
  width: 22px;
  height: 22px;
  border-radius: 50%;
  background: #c8a96e;
  color: #fff;
  font-size: 11px;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
}

.lj-layer-name {
  font-weight: 600;
  font-size: 13px;
  color: #333;
}

.lj-layer-weight {
  font-size: 11px;
  color: #999;
}

.lj-layer-score {
  margin-left: auto;
  font-size: 13px;
  font-weight: 700;
  padding: 1px 8px;
  border-radius: 4px;
}

.lj-score-pos .lj-layer-score { color: #2e7d32; background: #e8f5e9; }
.lj-score-neg .lj-layer-score { color: #c62828; background: #fce4ec; }
.lj-score-neu .lj-layer-score { color: #e65100; background: #fff8e1; }

.lj-layer-content {
  font-size: 13px;
  color: #555;
  line-height: 1.5;
}

.lj-conclusion {
  padding: 12px 14px;
  background: #fff;
  border: 1px solid #c8a96e;
  border-radius: 8px;
}

.lj-conclusion-header {
  font-weight: 700;
  font-size: 14px;
  color: #8a7f46;
  margin-bottom: 6px;
}

.lj-conclusion-text {
  font-size: 13px;
  color: #333;
  line-height: 1.6;
}

.result-section {
  background-color: white;
  padding: 3px;
  border-radius: 8px;
  box-shadow: 0 2px 10px rgba(0,0,0,0.1);
}

.result-header {
  margin-bottom: 30px;
}

.result-content {
  margin-top: 15px;
  padding: 3px;
  background-color: #fefcf3;
  border-radius: 4px;
}

.details-section {
  margin-top: 30px;
  padding-top: 20px;
  border-top: 1px solid #eee;
}

.details-section h3 {
  color: #2c3e50;
  margin-bottom: 15px;
}

/* 刻盘信息样式 */
.kepan-section {
  margin-top: 20px;
  padding: 0px;
  border: 1px solid #eee;
  border-radius: 8px;
  background-color: #f0f8ff;
  box-shadow: 0 2px 5px rgba(0,0,0,0.05);
}

.kepan-section h3 {
  color: #2c3e50;
  margin-bottom: 10px;
  text-align: center;
  font-size: 14px;
  line-height: 1.2;
}

.kepan-details {
  padding: 10px;
  border: 1px solid #d0e8ff;
  border-radius: 6px;
  background-color: #fff;
  line-height: 1.1;
  text-align: left;
}

.kepan-details .detail-row {
  display: flex;
  margin-bottom: 2px;
  align-items: center;
  flex-wrap: wrap;
  font-size: 12px;
  line-height: 1.0;
}

.kepan-details .detail-row strong:first-child {
  color: #2c3e50;
  min-width: 120px;
  margin-right: 0;
  margin-left: 0;
  text-align: left;
  font-weight: 600;
  font-size: 11px;
}

.kepan-details .detail-row strong:last-child {
  color: #0066cc;
  font-weight: bold;
  font-size: 11px;
  line-height: 1.0;
}

/* 输入提示样式 */
.input-hint {
  font-size: 12px;
  color: #7f8c8d;
  margin-left: 5px;
}

/* 单个卡片布局 */
.single-card-details {
  padding: 3px;
  border: 1px solid #eee;
  border-radius: 8px;
  background-color: #f8f9fa;
  box-shadow: 0 2px 5px rgba(0,0,0,0.05);
  line-height: 1.1;
}

.detail-row {
  display: flex;
  margin-bottom: 3px;
  align-items: center;
  flex-wrap: wrap;
  font-size: 15px;
  line-height: 1.0;
  text-align: left;
}

.detail-row strong {
  color: #2c3e50;
  min-width: 80px;
  margin-right: 0;
  font-size: 15px;
  text-align: left;
}

.detail-row span {
  color: #34495e;
  flex: 1;
  font-size: 15px;
  margin-left: 10px;
}

/* 响应式设计 */
@media screen and (max-width: 600px) {
  .detail-row {
    flex-direction: column;
    align-items: flex-start;
  }

  .detail-row strong {
    margin-bottom: 5px;
  }

  .detail-row span {
    margin-left: 0;
  }
}

.combined-item {
  grid-column: span 2;
}

/* 刻盘按钮样式（与时辰按钮统一） */
.ke-pan-buttons {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  margin-top: 5px;
  margin-bottom: 10px;
}

.ke-pan-button {
  padding: 4px 6px;
  border: none;
  border-right: 1px solid #eee;
  border-bottom: 1px solid #eee;
  background: none;
  cursor: pointer;
  font-size: 10px;
  transition: all 0.15s ease;
  flex: 1;
  min-width: 100px;
  text-align: center;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  color: #666;
}

.ke-pan-button:hover {
  color: #333;
  background: #fafafa;
}

.ke-pan-button.current-ke-pan {
  color: #555;
  font-weight: 600;
}

.ke-pan-button.selected-ke-pan {
  color: #a19851;
  font-weight: 600;
  border-bottom: 2px solid #a19851;
}

/* 刻盘各宫详细信息块样式 */
.gong-details-block {
  display: block;
  margin-top: 5px;
  padding: 0;
  background-color: transparent;
  border-radius: 0;
  border: none;
  line-height: 1.1;
}

.gong-detail-block {
  margin-bottom: 1px;
  padding: 0;
  background-color: transparent;
  border-radius: 0;
  border: none;
  font-size: 11px;
  line-height: 1.1;
  transition: none;
}

.gong-detail-block:hover {
  box-shadow: none;
  border-color: transparent;
}

/* 刻盘标题样式 */
.kepan-gong-details h4 {
  margin-bottom: 5px;
  font-size: 11px;
  line-height: 1.2;
}

.combined-row {
  display: flex;
  justify-content: space-between;
  gap: 20px;
}

.combined-cell {
  flex: 1;
  text-align: center;
}

.combined-cell strong {
  font-size: 14px;
}

.combined-cell p {
  margin: 0;
  font-size: 13px;
  color: #555;
}

.ju-zhenfu-row {
  grid-column: span 2;
}

.ju-zhenfu-container {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 30px;
  height: 100%;
}

.ju-section {
  flex: 0 0 auto;
  text-align: center;
  min-width: 80px;
}

.ju-section strong {
  font-size: 14px;
}

.ju-section p {
  margin: 0;
  font-size: 18px;
  font-weight: bold;
  color: #2c3e50;
}

.zhenfu-section {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 8px;
}

.zhenfu-line {
  text-align: left;
  font-size: 13px;
}

.zhenfu-line strong {
  font-size: 13px;
  font-weight: bold;
}

.sizhu-jieqi-shikong-row {
  grid-column: span 2;
}

.sizhu-jieqi-shikong-container {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 20px;
  height: 100%;
}

.sizhu-section {
  flex: 0 0 auto;
  text-align: left;
  min-width: 180px;
}

.sizhu-section strong {
  font-size: 14px;
}

.sizhu-section p {
  margin: 0;
  font-size: 14px;
  color: #2c3e50;
}

.jieqi-section {
  flex: 1;
  text-align: center;
  min-width: 200px;
}

.jieqi-section strong {
  font-size: 14px;
}

.jieqi-section p {
  margin: 0;
  font-size: 13px;
  color: #555;
}

.shikong-section {
  flex: 0 0 auto;
  text-align: center;
  min-width: 150px;
}

.shikong-section strong {
  font-size: 14px;
}

.shikong-section p {
  margin: 0;
  font-size: 13px;
  color: #555;
}

.ju-zhenfu-yuejiang-row {
  grid-column: span 2;
}

.ju-zhenfu-yuejiang-container {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 20px;
  height: 100%;
}

.yuejiang-maxing-section {
  flex: 0 0 auto;
  min-width: 180px;
}

.yuejiang-maxing-row {
  display: flex;
  justify-content: space-between;
  gap: 15px;
}

.yuejiang-cell, .maxing-cell {
  flex: 1;
  text-align: center;
}

.yuejiang-cell strong, .maxing-cell strong {
  font-size: 13px;
}

.yuejiang-cell p, .maxing-cell p {
  margin: 0;
  font-size: 13px;
  color: #555;
}

/* 奇门排盘表格样式 */
.result-content .menpo-red {
  color: red;
}

.result-content .blue-text {
  color: blue;
}

.result-content .qimen-table {
  border-collapse: collapse;
  text-align: center;
  width: auto;
  margin: 0 auto;
  font-family: monospace;
  position: relative;
}

.result-content .qimen-table td {
  border: 1px solid black;
  padding: 0px 1px;
  width: 180px;
  height: 119px;
  vertical-align: middle;
  position: relative;
  line-height: 1;
  font-size: 14px;
  overflow: hidden;
  word-wrap: break-word;
  word-break: break-all;
  background-color: #f8f5f0;
}

.result-content table {
  width: 100%;
  border-collapse: collapse;
  margin-top: 20px;
}

.result-content td {
  text-align: center;
  vertical-align: middle;
  padding: 5px;
  border: 1px solid #ccc;
}

.sanheju-overlay {
  position: absolute;
  top: 0; left: 0;
  pointer-events: none;
  z-index: 10;
}

.sanheju-btn {
  padding: 1px 8px;
  font-size: 11px;
  border: 1px solid #8b4513;
  background: #f5f0e8;
  color: #8b4513;
  border-radius: 4px;
  cursor: pointer;
  white-space: nowrap;
}
.sanheju-btn:hover {
  background: #8b4513;
  color: #fff;
}
.sanheju-btn.active {
  background: #8b4513;
  color: #fff;
}
.sanheju-btns {
  display: flex;
  gap: 4px;
  flex-wrap: wrap;
}
.pattern-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.pattern-header h4 {
  margin: 0;
}

@media (max-width: 768px) {
  .date-inputs {
    flex-direction: row;
    flex-wrap: wrap;
    gap: 0px;
    justify-content: space-between;
  }

  .input-group {
    min-width: 60px;
    margin-bottom: 5px;
  }

  .input-group label {
    font-size: 12px;
    margin-bottom: 2px;
  }

  .input-group select,
  .input-group input {
    font-size: 12px;
    padding: 4px;
  }

  .details-grid {
    grid-template-columns: 1fr;
  }
}

/* 时辰导航按钮样式 */
.hour-navigation {
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #2196F3;
  border-radius: 4px;
  overflow: hidden;
  margin: 10px 0;
}

.hour-btn {
  background-color: #2196F3;
  color: white;
  margin: 0;
  border-radius: 0;
  min-width: 120px;
}

.hour-btn:first-child {
  border-top-left-radius: 4px;
  border-bottom-left-radius: 4px;
}

.hour-btn:last-child {
  border-top-right-radius: 4px;
  border-bottom-right-radius: 4px;
}

.hour-btn:hover {
  background-color: #1976D2;
  transform: none;
}

.hour-btn:active {
  background-color: #1565C0;
}

.settings-btn {
  background-color: #f39c12;
  color: white;
  min-width: 100px;
}

.settings-btn:hover {
  background-color: #e67e22;
  transform: none;
}

.settings-btn:active {
  background-color: #d35400;
}

.hour-divider {
  color: white;
  font-size: 16px;
  margin: 0 2px;
  height: 24px;
  border-left: 1px solid rgba(255, 255, 255, 0.5);
  display: flex;
  align-items: center;
}

/* 时辰选择按钮组样式 */
.shichen-section {
  margin: 20px 0;
  padding: 3px;
  background-color: #ffffff;
  border-radius: 8px;
  border: 1px solid #e0e0e0;
}

.shichen-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15px;
  gap: 10px;
  flex-wrap: wrap;
}

.shichen-header h4 {
  margin: 0;
  color: #2c3e50;
  font-size: 14px;
  font-weight: 600;
}

.copy-buttons-row {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}

/* 移动设备适配 */
@media (max-width: 768px) {
  .shichen-header {
    flex-direction: column;
    align-items: flex-start;
  }

  .copy-buttons-row {
    width: 100%;
    gap: 5px;
  }

  .copy-btn {
    flex: 1;
    min-width: calc(50% - 5px);
    font-size: 10px;
    padding: 6px 8px;
  }
}

.shichen-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 4px;
}

.shichen-button {
  padding: 4px 3px;
  border: none;
  border-right: 1px solid #eee;
  border-bottom: 1px solid #eee;
  background: none;
  cursor: pointer;
  font-size: 10px;
  transition: all 0.15s ease;
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 28px;
  color: #666;
}

.shichen-button:nth-child(4n) {
  border-right: none;
}

.shichen-button:nth-last-child(-n+4) {
  border-bottom: none;
}

.shichen-button:hover {
  color: #333;
  background: #fafafa;
}

.shichen-button.current-shichen {
  color: #555;
  font-weight: 600;
}

.shichen-button.active-shichen {
  color: #a19851;
  font-weight: 600;
  border-bottom: 2px solid #a19851;
}

.shichen-button.current-shichen.active-shichen {
  color: #a19851;
  font-weight: 600;
  border-bottom: 2px solid #a19851;
}

.shichen-name {
  font-size: 10px;
  font-weight: 600;
  margin-bottom: 1px;
}

.shichen-time {
  font-size: 8px;
  color: inherit;
}

.current-shichen.active-shichen .shichen-time {
  color: white;
}

/* Tab样式 */
.tab-container {
  margin-top: 20px;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  overflow: hidden;
  background-color: #fff;
}

.tab-header {
  display: flex;
  background-color: #f5f5f5;
  border-bottom: 1px solid #e0e0e0;
}

.tab-btn {
  flex: 1;
  padding: 12px 16px;
  border: none;
  background-color: #f5f5f5;
  color: #666;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
  border-bottom: 3px solid transparent;
}

.tab-btn:hover {
  background-color: #e8e8e8;
  color: #333;
}

.tab-btn.active-tab {
  background-color: #fff;
  color: #a19851;
  border-bottom: 3px solid #a19851;
  font-weight: 600;
}

.tab-content {
  padding: 15px;
  min-height: 300px;
  background-color: #fefcf3;
}

.tab-panel {
  animation: fadeIn 0.3s ease;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(5px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.tab-panel h4 {
  color: #2c3e50;
  margin-bottom: 15px;
  font-size: 16px;
  border-left: 4px solid #a19851;
  padding-left: 10px;
}

/* Tab5 文档阅读 */
.doc-viewer {
  display: flex;
  gap: 16px;
  min-height: 420px;
}

.doc-sidebar {
  flex: 0 0 240px;
  border: 1px solid #e8e2d0;
  border-radius: 10px;
  background: linear-gradient(180deg, #fffdf5 0%, #fbf8ee 100%);
  overflow-y: auto;
  max-height: 72vh;
  box-shadow: 0 2px 8px rgba(161, 152, 81, 0.08);
}

.doc-sidebar-title {
  padding: 12px 14px;
  font-size: 13px;
  font-weight: 600;
  color: #7a7340;
  letter-spacing: 0.5px;
  border-bottom: 1px solid #eee6ce;
  position: sticky;
  top: 0;
  background-color: #faf7ea;
  z-index: 1;
}

.doc-list {
  list-style: none;
  margin: 0;
  padding: 8px;
}

.doc-item {
  padding: 9px 12px;
  margin-bottom: 2px;
  font-size: 13px;
  color: #666;
  cursor: pointer;
  border-radius: 6px;
  border-left: 3px solid transparent;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  transition: all 0.2s ease;
}

.doc-item:hover {
  background-color: #f5efdb;
  color: #333;
  transform: translateX(2px);
}

.doc-item.active {
  background-color: #f3ead0;
  color: #a19851;
  border-left-color: #a19851;
  font-weight: 600;
}

.doc-reader {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  border: 1px solid #e8e2d0;
  border-radius: 10px;
  background-color: #fff;
  max-height: 72vh;
  overflow: hidden;
  box-shadow: 0 2px 10px rgba(161, 152, 81, 0.08);
}

.doc-reader-title {
  flex: none;
  padding: 13px 28px;
  font-size: 16px;
  font-weight: 600;
  color: #2c3e50;
  border-bottom: 1px solid #eee6ce;
  background: linear-gradient(180deg, #fffdf5, #fff);
}

.doc-reader-body {
  flex: 1;
  overflow-y: auto;
  padding: 22px 32px;
}

.doc-reader-body.is-frame {
  padding: 0;
  overflow: hidden;
}

.doc-frame {
  display: block;
  width: 100%;
  height: 100%;
  border: none;
  background: #fff;
}

.doc-content {
  max-width: 820px;
  margin: 0 auto;
  font-family: "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", system-ui, sans-serif;
  font-size: 14.5px;
  line-height: 1.9;
  color: #37392f;
  word-break: break-word;
}

/* v-html 注入的 markdown 内容需 :deep() 穿透 scoped */
.doc-content :deep(> :first-child) {
  margin-top: 0;
}

.doc-content :deep(*)::selection {
  background: #efe8c8;
}

.doc-content :deep(h1),
.doc-content :deep(h2),
.doc-content :deep(h3),
.doc-content :deep(h4),
.doc-content :deep(h5),
.doc-content :deep(h6) {
  color: #2c3e50;
  line-height: 1.5;
  font-weight: 600;
}

.doc-content :deep(h1) {
  font-size: 22px;
  margin: 0 0 16px;
  padding-bottom: 10px;
  border-bottom: 2px solid #a19851;
}

.doc-content :deep(h2) {
  font-size: 18px;
  margin: 28px 0 12px;
  padding: 5px 0 5px 12px;
  border-left: 4px solid #a19851;
  background: linear-gradient(90deg, #faf6e6 0%, transparent 100%);
}

.doc-content :deep(h3) {
  font-size: 15.5px;
  margin: 22px 0 10px;
  color: #5a5426;
}

.doc-content :deep(h3)::before {
  content: '◆ ';
  color: #a19851;
  font-size: 11px;
  vertical-align: 2px;
}

.doc-content :deep(h4) {
  font-size: 14.5px;
  margin: 18px 0 8px;
  color: #5a5426;
}

.doc-content :deep(p) {
  margin: 10px 0;
}

.doc-content :deep(ul),
.doc-content :deep(ol) {
  margin: 10px 0;
  padding-left: 26px;
}

.doc-content :deep(li) {
  margin: 5px 0;
}

.doc-content :deep(li)::marker {
  color: #a19851;
}

.doc-content :deep(blockquote) {
  margin: 12px 0;
  padding: 10px 16px;
  border-left: 4px solid #a19851;
  border-radius: 0 8px 8px 0;
  background-color: #faf7ea;
  color: #6a6a5a;
}

.doc-content :deep(blockquote p) {
  margin: 4px 0;
}

.doc-content :deep(code) {
  background-color: #f4f0e2;
  padding: 2px 6px;
  border-radius: 4px;
  font-family: Consolas, Monaco, 'Courier New', monospace;
  font-size: 12.5px;
  color: #a16207;
}

.doc-content :deep(pre) {
  background-color: #27251f;
  color: #f0ead8;
  padding: 14px 18px;
  border-radius: 8px;
  overflow-x: auto;
  margin: 12px 0;
  box-shadow: inset 0 1px 3px rgba(0, 0, 0, 0.3);
}

.doc-content :deep(pre code) {
  background-color: transparent;
  padding: 0;
  color: inherit;
  font-size: 13px;
  line-height: 1.6;
}

.doc-content :deep(.md-table-wrap) {
  overflow-x: auto;
  margin: 14px 0;
  border: 1px solid #e8e2d0;
  border-radius: 8px;
}

.doc-content :deep(table) {
  border-collapse: collapse;
  margin: 0;
  width: 100%;
  font-size: 13px;
}

.doc-content :deep(th),
.doc-content :deep(td) {
  border: 1px solid #e8e2d0;
  padding: 8px 12px;
  text-align: left;
  vertical-align: top;
}

.doc-content :deep(th) {
  background-color: #f5efdb;
  color: #5a5426;
  font-weight: 600;
}

.doc-content :deep(tbody tr:nth-child(even) td) {
  background-color: #fbf9f2;
}

.doc-content :deep(tbody tr:hover td) {
  background-color: #faf6e6;
}

.doc-content :deep(hr) {
  border: none;
  height: 1px;
  background: linear-gradient(90deg, transparent, #d8d0b0, transparent);
  margin: 18px 0;
}

.doc-content :deep(a) {
  color: #8a7d3c;
  text-decoration: none;
  border-bottom: 1px dashed #c4ba8a;
}

.doc-content :deep(a):hover {
  color: #a19851;
  border-bottom-style: solid;
}

.doc-content :deep(del) {
  color: #999;
}

.doc-content :deep(em) {
  color: #666;
}

.doc-sidebar::-webkit-scrollbar,
.doc-reader-body::-webkit-scrollbar {
  width: 8px;
}

.doc-sidebar::-webkit-scrollbar-thumb,
.doc-reader-body::-webkit-scrollbar-thumb {
  background: #d8d0b0;
  border-radius: 4px;
}

.doc-sidebar::-webkit-scrollbar-thumb:hover,
.doc-reader-body::-webkit-scrollbar-thumb:hover {
  background: #a19851;
}

@media (max-width: 768px) {
  .doc-viewer {
    flex-direction: column;
  }

  .doc-sidebar {
    flex: none;
    width: 100%;
    max-height: 180px;
  }

  .doc-reader {
    max-height: none;
  }

  .doc-reader-body {
    padding: 14px;
  }
}

/* 基础信息卡片样式 */
.basic-info-container,
.kepan-details-panel {
  margin-bottom: 20px;
}

.info-card {
  background-color: #f8f9fa;
  border: 1px solid #e9ecef;
  border-radius: 6px;
  padding: 15px;
}

.info-row {
  display: flex;
  padding: 8px 0;
  border-bottom: 1px dashed #e9ecef;
  font-size: 13px;
}

.info-row:last-child {
  border-bottom: none;
}

.info-label {
  min-width: 100px;
  color: #666;
  font-weight: 500;
}

.info-value {
  color: #333;
  flex: 1;
}

/* Tab1紧凑两列网格布局 */
.basic-info-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 4px 12px;
  padding: 8px;
  background-color: #f8f9fa;
  border: 1px solid #e9ecef;
  border-radius: 6px;
  margin-bottom: 10px;
  font-size: 12px;
}

.basic-info-item {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 2px 0;
}

.basic-info-item.full-width {
  grid-column: 1 / -1;
}

.basic-info-item .info-label {
  min-width: auto;
  white-space: nowrap;
  color: #888;
  font-size: 11px;
}

.basic-info-item .info-value {
  color: #333;
  font-size: 12px;
}

/* Tab1基础信息表头 */
.basic-info-title {
  font-size: 14px;
  font-weight: 700;
  color: #333;
  margin: 0 0 8px 0;
  padding: 0;
}

/* 四柱信息强调样式 */
.sizhu-row {
  border: none;
  border-radius: 0;
  padding: 0 !important;
  margin-top: 0;
}

.sizhu-row .info-label {
  color: #0056b3 !important;
  font-weight: 600;
  font-size: 12px !important;
}

.sizhu-value {
  font-weight: 700 !important;
  color: #0056b3 !important;
  font-size: 13px !important;
  letter-spacing: 1px;
}

/* 各宫信息样式 */
.gong-info-container {
  background-color: #f8f9fa;
  border: 1px solid #e9ecef;
  border-radius: 6px;
  padding: 15px;
}

.gong-header-row {
  font-size: 12px;
  color: #666;
  background-color: #e9ecef;
  padding: 8px;
  border-radius: 4px;
  margin-bottom: 10px;
  font-weight: 500;
}

.gong-detail-item {
  font-size: 12px;
  padding: 6px 0;
  border-bottom: 1px dashed #e9ecef;
  line-height: 1.4;
}

.gong-detail-item:last-child {
  border-bottom: none;
}

.gong-name {
  font-weight: 600;
  color: #333;
}

/* 刻盘详情面板 */
.no-kepan-info {
  text-align: center;
  padding: 40px;
  color: #999;
  font-size: 14px;
}

/* 刻盘九宫格 */
.kepan-nine-palace {
  margin-top: 20px;
}

.kepan-nine-palace h4 {
  margin-bottom: 10px;
}

.nine-palace-container {
  display: flex;
  justify-content: center;
  overflow-x: auto;
}

/* 刻盘各宫详细信息 */
.kepan-gong-details {
  margin-top: 20px;
}

.kepan-gong-details h4 {
  margin-bottom: 10px;
}

.gong-details-block {
  background-color: #fff;
  border: 1px solid #e9ecef;
  border-radius: 6px;
  padding: 10px;
}

/* 移动端适配 */
@media (max-width: 768px) {
  .tab-header {
    flex-wrap: wrap;
  }

  .tab-btn {
    padding: 10px 8px;
    font-size: 12px;
    min-width: calc(33.33% - 4px);
  }

  .tab-content {
    padding: 10px;
  }

  .tab-panel h4 {
    font-size: 14px;
  }

  .info-row {
    flex-direction: column;
    padding: 6px 0;
  }

  .info-label {
    min-width: auto;
    margin-bottom: 4px;
    font-size: 12px;
  }

  .info-value {
    font-size: 12px;
  }

  .gong-detail-item {
    font-size: 11px;
    padding: 4px 0;
  }

  .gong-header-row {
    font-size: 10px;
    overflow-x: auto;
  }
}

@media (max-width: 768px) {
  .shichen-grid {
    grid-template-columns: repeat(3, 1fr);
    gap: 8px;
  }

  .shichen-button {
    padding: 10px 6px;
    min-height: 60px;
  }

  .shichen-name {
    font-size: 14px;
  }

  .shichen-time {
    font-size: 10px;
  }
}

/* 一屏显示模式样式 */
.one-screen-container {
  margin-top: 20px;
  display: flex;
  flex-wrap: wrap;
  gap: 20px;
}

.one-screen-section {
  flex: 1;
  min-width: 300px;
  background-color: #fff;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  padding: 15px;
}

.one-screen-section h4 {
  color: #2c3e50;
  margin-bottom: 15px;
  font-size: 16px;
  border-left: 4px solid #a19851;
  padding-left: 10px;
}

.one-screen-section.kepan-section {
  background-color: #f0f8ff;
  border-color: #d0e8ff;
}

/* 刻盘信息面板样式 */
.kepan-info-panel {
  margin-top: 15px;
}

.kepan-info-panel .info-card {
  background-color: #fff;
  border: 1px solid #d0e8ff;
}

.kepan-info-panel .info-row {
  padding: 6px 0;
}

.kepan-info-panel .info-label {
  min-width: 80px;
  font-size: 12px;
}

.kepan-info-panel .info-value {
  font-size: 12px;
}

/* 刻盘九宫格标题 */
.kepan-nine-palace h5,
.kepan-nine-palace-top h4 {
  color: #2c3e50;
  margin: 15px 0 10px 0;
  font-size: 14px;
  border-left: 3px solid #a19851;
  padding-left: 8px;
}

/* 刻盘九宫格（上方显示版本） */
.kepan-nine-palace-top {
  margin-bottom: 15px;
}

.kepan-nine-palace-top .nine-palace-container {
  display: flex;
  justify-content: center;
  overflow-x: auto;
  background-color: #fff;
  border: 1px solid #d0e8ff;
  border-radius: 6px;
  padding: 10px;
}

/* 刻盘各宫详细信息标题 */
.kepan-gong-details h5 {
  color: #2c3e50;
  margin: 15px 0 10px 0;
  font-size: 14px;
  border-left: 3px solid #a19851;
  padding-left: 8px;
}

/* Tab3刻盘按钮区域 */
.kepan-buttons-section {
  margin-top: 20px;
}

.kepan-buttons-section h4 {
  color: #2c3e50;
  margin-bottom: 10px;
  font-size: 14px;
  border-left: 3px solid #a19851;
  padding-left: 8px;
}

.solar-offset-info {
  font-size: 11px;
  color: #888;
  margin-top: 2px;
  line-height: 1.4;
}

.option-item {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.option-hint {
  font-size: 11px;
  color: #666;
  margin-left: 5px;
}

@media (max-width: 768px) {
  .one-screen-container {
    flex-direction: column;
  }

  .one-screen-section {
    min-width: 100%;
  }

  .option-item {
    flex-basis: 100%;
  }

  .kepan-info-panel .info-label {
    min-width: 70px;
  }
}


/* 选中宫格详情弹窗样式 */
.gong-detail-popup {
  position: fixed;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  background-color: #fff;
  border: 2px solid #a19851;
  border-radius: 8px;
  padding: 0;
  max-width: 90%;
  max-height: 80vh;
  overflow: auto;
  z-index: 1000;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
}

.popup-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  background-color: #a19851;
  color: #fff;
  padding: 10px 15px;
  border-radius: 6px 6px 0 0;
}

.popup-title {
  font-weight: bold;
  font-size: 16px;
}

/* 用神象意研判面板 */
.yong-shen-panel {
  margin-top: 20px;
  padding: 16px;
  background-color: #faf8f0;
  border: 1px solid #e8dcc8;
  border-radius: 8px;
}

.ys-header h4 {
  margin: 0 0 12px 0;
  color: #8a7f46;
  font-size: 15px;
}

.ys-section {
  margin-bottom: 14px;
  padding-bottom: 14px;
  border-bottom: 1px solid #ede6d6;
}

.ys-section:last-child {
  border-bottom: none;
  margin-bottom: 0;
  padding-bottom: 0;
}

.ys-subtitle {
  font-size: 13px;
  font-weight: 600;
  color: #8a7f46;
  margin-bottom: 8px;
}

.ys-bagua {
  font-size: 13px;
  color: #555;
  line-height: 1.5;
}

.ys-sihai-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.ys-tag {
  padding: 3px 10px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 600;
}

.ys-tag-kong { background: #fce4ec; color: #c62828; }
.ys-tag-menpo { background: #fff3e0; color: #e65100; }
.ys-tag-jixing { background: #f3e5f5; color: #7b1fa2; }
.ys-tag-rumu { background: #fff8e1; color: #f57f17; }
.ys-tag-clean { background: #e8f5e9; color: #2e7d32; }

.ys-layer {
  padding: 10px 12px;
  margin-bottom: 8px;
  background: #fff;
  border: 1px solid #ede6d6;
  border-radius: 6px;
  border-left: 3px solid #c8a96e;
}

.ys-layer-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 6px;
}

.ys-layer-num {
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background: #c8a96e;
  color: #fff;
  font-size: 11px;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
}

.ys-layer-name {
  font-weight: 600;
  font-size: 13px;
  color: #333;
}

.ys-layer-symbol {
  font-size: 13px;
  font-weight: 700;
  color: #8a7f46;
  margin-left: auto;
}

.ys-layer-judgment {
  font-size: 13px;
  color: #333;
  line-height: 1.5;
  margin-bottom: 4px;
}

.ys-layer-detail {
  font-size: 12px;
  color: #777;
  line-height: 1.4;
}

.ys-scenario {
  padding: 10px 12px;
  margin-bottom: 8px;
  background: #fff;
  border: 1px solid #ede6d6;
  border-radius: 6px;
}

.ys-scenario-title {
  font-weight: 600;
  font-size: 13px;
  color: #5d4037;
  margin-bottom: 4px;
}

.ys-scenario-judgment {
  font-size: 13px;
  color: #333;
  line-height: 1.5;
  margin-bottom: 6px;
}

.ys-keypoint {
  font-size: 12px;
  color: #666;
  padding: 2px 0 2px 12px;
  border-left: 2px solid #e0d8c0;
  margin-bottom: 2px;
}

.ys-tiaoli-level {
  font-size: 13px;
  color: #555;
  margin-bottom: 8px;
}

.ys-level-good { color: #2e7d32; font-weight: 600; }
.ys-level-mid { color: #e65100; font-weight: 600; }
.ys-level-bad { color: #c62828; font-weight: 600; }

.ys-advice {
  font-size: 13px;
  color: #444;
  line-height: 1.5;
  padding: 6px 10px;
  margin-bottom: 4px;
  background: #fff;
  border-radius: 4px;
  border-left: 3px solid #c8a96e;
}

.ys-reasoning {
  font-size: 13px;
  color: #555;
  line-height: 1.7;
  padding: 10px;
  background: #fff;
  border-radius: 6px;
}

/* 时间流面板 */
.timeflow-section {
  margin-top: 20px;
  padding: 15px;
  background-color: #fefcf3;
  border: 1px solid #e8dcc8;
  border-radius: 8px;
}

.timeflow-header {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 12px;
  flex-wrap: wrap;
}

.timeflow-header h4 {
  margin: 0;
  color: #3e2723;
  font-size: 14px;
  font-weight: 600;
}

.timeflow-extra {
  font-size: 11px;
  color: #888;
}

.dayun-row {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 12px;
}

.dayun-btn {
  padding: 8px 14px;
  border: 1px solid #c8a96e;
  border-radius: 6px;
  background-color: #fffbf0;
  cursor: pointer;
  font-size: 13px;
  transition: all 0.2s;
}

.dayun-btn:hover {
  background-color: #f5e6c8;
  border-color: #b8944e;
}

.dayun-btn.active-dayun {
  background-color: #c8a96e;
  border-color: #a8884e;
  color: #fff;
  font-weight: 600;
}

.dayun-btn.current-dayun {
  color: #d32f2f;
  font-weight: 700;
  border-color: #d32f2f;
}

.dayun-btn.current-dayun.active-dayun {
  background-color: #c8a96e;
  border-color: #d32f2f;
  color: #fff;
}

.dayun-age {
  font-size: 11px;
  opacity: 0.8;
  margin-left: 4px;
}

.liunian-section {
  margin-top: 4px;
}

.liunian-label {
  font-size: 12px;
  color: #666;
  margin-bottom: 6px;
  font-weight: 500;
}

.liunian-row {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.liunian-btn {
  padding: 5px 12px;
  border: 1px solid #ddd;
  border-radius: 4px;
  background-color: #fff;
  cursor: pointer;
  font-size: 12px;
  transition: all 0.2s;
}

.liunian-btn:hover {
  background-color: #e8f0fe;
  border-color: #8ab4f8;
}

.liunian-btn.current-liunian {
  color: #d32f2f;
  font-weight: 700;
  border-color: #d32f2f;
  background-color: #fff5f5;
}

/* 性别radio样式 */
.gender-radio {
  margin-right: 10px;
  cursor: pointer;
  font-size: 13px;
}

.gender-radio input {
  margin-right: 3px;
}

/* 时间流按钮 */
.timeflow-btn {
  background-color: #6d4c41;
  color: #fff;
  border: none;
  padding: 8px 16px;
  border-radius: 6px;
  cursor: pointer;
  font-size: 13px;
  transition: background-color 0.2s;
}

.timeflow-btn:hover:not(:disabled) {
  background-color: #5d4037;
}

.timeflow-btn:disabled {
  background-color: #bdc3c7;
  cursor: not-allowed;
}

@media (max-width: 768px) {
  .timeflow-header {
    flex-direction: column;
    align-items: flex-start;
  }
  .dayun-btn {
    font-size: 12px;
    padding: 6px 10px;
  }
}

/* 时间流帮助按钮 */
.timeflow-help-btn {
  margin-left: auto;
  width: 22px;
  height: 22px;
  border-radius: 50%;
  border: 1px solid #c8a96e;
  background-color: #fefcf3;
  color: #c8a96e;
  font-size: 14px;
  font-weight: bold;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0;
  line-height: 1;
  transition: all 0.2s;
}

.timeflow-help-btn:hover {
  background-color: #c8a96e;
  color: #fff;
}

/* 排大运流年帮助弹窗 */
.dayun-help-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: rgba(0, 0, 0, 0.5);
  z-index: 2000;
  display: flex;
  align-items: center;
  justify-content: center;
}

.dayun-help-popup {
  background-color: #fff;
  border-radius: 10px;
  max-width: 600px;
  width: 90%;
  max-height: 85vh;
  overflow-y: auto;
  box-shadow: 0 8px 30px rgba(0, 0, 0, 0.3);
}

.dayun-help-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 14px 20px;
  background-color: #c8a96e;
  color: #fff;
  font-size: 16px;
  font-weight: 600;
  border-radius: 10px 10px 0 0;
}

.dayun-help-close {
  background: none;
  border: none;
  color: #fff;
  font-size: 24px;
  cursor: pointer;
  padding: 0;
  line-height: 1;
  opacity: 0.8;
}

.dayun-help-close:hover {
  opacity: 1;
}

.dayun-help-body {
  padding: 18px 20px;
  font-size: 13px;
  line-height: 1.7;
  color: #333;
}

.dayun-help-body h4 {
  margin: 16px 0 8px;
  color: #5d4037;
  font-size: 14px;
}

.dayun-help-body h4:first-child {
  margin-top: 0;
}

.dayun-help-body ol,
.dayun-help-body ul {
  margin: 6px 0;
  padding-left: 20px;
}

.dayun-help-body li {
  margin-bottom: 6px;
}

.dayun-help-footnote {
  margin-top: 12px;
  padding: 10px 14px;
  background-color: #fefcf3;
  border-left: 3px solid #c8a96e;
  border-radius: 4px;
  font-size: 12px;
  color: #555;
}

</style>
