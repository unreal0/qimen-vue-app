# 功能变更记录

## 2026-06-09
- **功能**: 项目配置初始化（AGENTS.md + opencode.json + FEATURE_LOG.md）
- **文件**: `AGENTS.md`, `opencode.json`, `FEATURE_LOG.md`
- **提交**: chore(project): 初始化项目 AI 配置与功能变更记录

## 2026-06-09
- **功能**: 时盘九宫格底部显示十二地支（按顺时针布局，中宫无）
- **文件**: `src/utils/qimenAlgorithm.ts`, `src/utils/qimenKePanAlgorithm.ts`
- **提交**: feat(utils): 九宫格底部显示十二地支固定布局

## 2026-06-09
- **功能**: 调整地支显示：艮宫顺序改寅丑、两字间加空格、颜色改灰度60%
- **文件**: `src/utils/qimenAlgorithm.ts`, `src/utils/qimenKePanAlgorithm.ts`
- **提交**: fix(utils): 调整地支显示顺序、间距和颜色

## 2026-06-09
- **功能**: 乾宫地支顺序改亥戌
- **文件**: `src/utils/qimenAlgorithm.ts`, `src/utils/qimenKePanAlgorithm.ts`
- **提交**: fix(utils): 乾宫地支顺序改亥戌

## 2026-06-09
- **功能**: 地支颜色从#999调淡至#bbb
- **文件**: `src/utils/qimenAlgorithm.ts`, `src/utils/qimenKePanAlgorithm.ts`
- **提交**: style(utils): 地支颜色从#999调淡至#bbb

## 2026-06-09
- **功能**: 点击九宫格显示奇仪格局（81种天盘干+地盘干组合）
- **文件**: `src/utils/qimenPatterns.ts`, `src/components/QimenPaiPan.vue`
- **提交**: feat(components): 九宫格点击展示奇仪格局卡片

## 2026-06-09
- **功能**: Tab4速查字典显示81种奇仪格局完整列表
- **文件**: `src/components/QimenPaiPan.vue`
- **提交**: feat(components): Tab4速查字典显示81种奇仪格局完整列表

## 2026-06-09
- **功能**: 刻盘九宫格鼠标点击显示五行生克颜色+奇仪格局卡片
- **文件**: `src/utils/qimenKePanAlgorithm.ts`, `src/components/QimenPaiPan.vue`
- **提交**: feat(components): 刻盘宫格点击五行生克与奇仪格局

## 2026-06-17
- **功能**: 真太阳时城市默认选沈阳
- **文件**: `src/components/QimenPaiPan.vue`
- **提交**: feat(components): 真太阳时城市默认选沈阳

## 2026-06-17
- **功能**: 时盘/刻盘基础信息日期后显示太阳时时间
- **文件**: `src/components/QimenPaiPan.vue`
- **提交**: feat(components): 时盘/刻盘基础信息日期后显示太阳时时间

## 2026-06-17
- **功能**: 设置页增加 AI 配置 tab
- **文件**: `src/components/SettingsPage.vue`
- **提交**: feat(components): 设置页增加 AI 配置 tab

## 2026-06-17
- **功能**: 时盘日期显示改为原始时间+太阳时偏差标注(太阳时+10分)格式
- **文件**: `src/components/QimenPaiPan.vue`
- **提交**: fix(components): 时盘日期显示改为原始时间+太阳时偏差标注

## 2026-08-04
- **功能**: 多派奇门引擎与六家聚合分析工具（张志春/么学声/王凤麟/童坤元四派引擎 + 评分系统 + 大运算法 + 王凤麟知识库）
- **文件**: `src/utils/*.ts`, `src/utils/knowledge/wangFenglin/`
- **提交**: feat(utils): 多派奇门引擎与六家聚合分析工具

## 2026-08-04
- **功能**: 新增双法切换/场景选择/评分面板组件，更新排盘/分析/设置页
- **文件**: `src/components/DualMethodToggle.vue`, `ScenarioSelector.vue`, `ScorePanel.vue`, `ScoringHelpPanel.vue`, `QimenPaiPan.vue`, `AiAnalysisPage.vue`, `SettingsPage.vue`
- **提交**: feat(components): 新增双法切换/场景选择/评分面板组件

## 2026-08-04
- **功能**: 新增奇门知识库文档与 VitePress wiki、试炼需求说明书系列
- **文件**: `docs/`, `wiki/`, `试炼需求说明书*.md`, `阴盘奇门算法.js`
- **提交**: docs: 新增奇门知识库文档与 VitePress wiki

## 2026-08-04
- **功能**: 重写 README 完善项目介绍与安装运行说明
- **文件**: `README.md`
- **提交**: docs: 重写 README 完善项目介绍与安装运行说明

## 2026-08-04
- **功能**: README 增加界面预览截图
- **文件**: `README.md`, `qimen1.PNG`, `qimen2.PNG`
- **提交**: docs: README 增加界面预览截图

## 2026-08-05
- **功能**: 项目许可证改为 GPL-3.0 开源（新增 LICENSE 文件，README 许可证章节同步更新）
- **文件**: `LICENSE`, `README.md`
- **提交**: docs: 项目许可证改为 GPL-3.0 开源

## 2026-08-05
- **功能**: README 安装章节增加 GitHub 克隆地址
- **文件**: `README.md`
- **提交**: docs: README 安装章节增加 GitHub 克隆地址

## 2026-08-05
- **功能**: README 赞助支持章节增加个人微信二维码
- **文件**: `README.md`, `微信图片_20260805165344_296_145.png`
- **提交**: docs: README 赞助支持章节增加个人微信二维码

## 2026-08-05
- **功能**: README 增加赞助支持章节（微信收款码两张）与项目简介文案
- **文件**: `README.md`, `微信图片_20260805162802_294_145.png`, `微信图片_20260805162803_295_145.jpg`
- **提交**: docs: README 增加赞助支持章节

## 2026-08-04
- **功能**: AI 配置密钥支持环境变量与后端兜底获取（localStorage 优先，环境变量/后端为备份；.env 已忽略提交）
- **文件**: `src/utils/aiConfigResolver.ts`, `src/components/AiAnalysisPage.vue`, `src/components/SettingsPage.vue`, `.env.example`, `.gitignore`
- **提交**: feat(utils): AI 配置密钥支持环境变量与后端兜底获取

## 2026-08-12
- **功能**: 新增 AI 模型配置与全息分析思想逻辑 Wiki 文档（含密钥三级解析优先级、四象三层断局逻辑、核心创新点与六家合断关系），并接入 VitePress 导航
- **文件**: `wiki/guide/model-config.md`, `wiki/guide/holographic-analysis.md`, `wiki/.vitepress/config.ts`
- **提交**: docs(wiki): 新增 AI 模型配置与全息分析思想逻辑文档

## 2026-08-12
- **功能**: 新增《双法分析逻辑剖析》文档，深度剖析全息四象分析法与王凤麟用神三纲纵横法（逻辑拆解、双法对比、P0-P3 问题清单、知识库门迫定义矛盾、P0+P1 修复方案）
- **文件**: `docs/双法分析逻辑剖析.md`, `FEATURE_LOG.md`
- **提交**: docs(docs): 新增双法分析逻辑剖析文档

## 2026-08-12
- **功能**: 修复王派引擎三处逻辑问题：①主客定位传入月令参数（修复 self 模式永远判"主"的死代码）②横向空间网生克方向精确化（"用神生他宫"泄气不再误计为被生支持）③门迫统一为"门克宫"正统定义（与全息法及知识库多数定义对齐），并清理 scoreRenHeGang 未用参数
- **文件**: `src/utils/wangFenglinEngine.ts`, `FEATURE_LOG.md`
- **提交**: fix(wangfenglin): 修复主客定位月令传参、横向网方向、统一门迫定义

## 2026-08-12
- **功能**: 新增 Tab5 文档阅读：左侧文档目录（动态扫描 docs/*.md），右侧 Markdown 渲染阅读，含新增轻量 markdown 渲染器（标题/表格/列表/代码块/引用/行内格式）
- **文件**: `src/components/QimenPaiPan.vue`, `src/utils/markdownRender.ts`, `FEATURE_LOG.md`
- **提交**: feat(components): 新增 Tab5 文档阅读（目录+Markdown渲染）

## 2026-08-12
- **功能**: Tab 标签去掉 "Tab1-Tab5" 编号前缀，仅保留中文名称（九宫格/基础+各宫/刻盘详情/速查字典/文档）
- **文件**: `src/components/QimenPaiPan.vue`, `FEATURE_LOG.md`
- **提交**: style(components): Tab 标签去除编号前缀

## 2026-08-12
- **功能**: 文档 Tab 排版美化：①修复 scoped 样式无法穿透 v-html 的问题（全部改 :deep()）②阅读区卡片化（标题栏+独立滚动体+820px 阅读列宽+阴影圆角）③排版细化（h1-h4 层级、表格斑马纹/hover、引用/代码块/行内代码、滚动条、列表 marker 主题色）④目录栏渐变背景+计数+长标题省略号 tooltip⑤切换文档自动回顶
- **文件**: `src/components/QimenPaiPan.vue`, `FEATURE_LOG.md`
- **提交**: style(components): 文档 Tab 排版美化与 :deep() 穿透修复

## 2026-08-12
- **功能**: 修复文档阅读器 <br> 显示为文本的问题：escapeHtml 后恢复 <br> 标签（覆盖段落合并插入的换行与源码自带 <br/>），段落/表格单元格均生效
- **文件**: `src/utils/markdownRender.ts`, `FEATURE_LOG.md`
- **提交**: fix(utils): 文档阅读器正确处理 br 换行

## 2026-08-12
- **功能**: 文档目录重组：根目录 19 篇"详细需求说明书"与"张志春 vs 么学声：知识体系全景对比"移入 docs/（供文档 Tab 阅读），删除 6家skill分析案例.md（236KB，避免打包体积过大）
- **文件**: `docs/` 目录（20 个文件迁移/删除）, `FEATURE_LOG.md`
- **提交**: docs: 需求说明书等文档迁移至 docs 目录并移除大体积案例文档
