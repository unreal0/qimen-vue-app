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
