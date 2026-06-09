# 项目指令

## Git 提交规范

1. **每完成一个功能**，立即执行：
   a) `git status` 和 `git diff` 确认改动无误
   b) `git add` 相关文件
   c) `git commit` 提交（不积攒改动）
   d) 在 `FEATURE_LOG.md` 中追加一条记录

2. **提交信息格式**：
   ```
   <type>(<scope>): <subject>
   ```
   - type: feat, fix, docs, style, refactor, test, chore, perf
   - scope: 模块名，如 utils, components, router

3. **FEATURE_LOG.md 记录格式**：
   ```
   ## YYYY-MM-DD
   - **功能**: [简述]
   - **文件**: [文件列表]
   - **提交**: [commit message]
   ```

4. **不主动执行 `git push`**，除非用户明确要求。

## 代码规范

- 类型注解完整，禁止使用 `any`
- 遵循项目现有的代码风格
- 完成后运行 `npm run type-check` 和 `npm run lint` 确保无报错
