# 奇门遁甲 Android 应用构建指南

## 项目概述

本项目使用 Capacitor 框架将 Vue 3 应用打包为原生 Android 应用。

## 技术栈

- **前端框架**: Vue 3 + TypeScript + Vite
- **打包工具**: Capacitor 8
- **目标平台**: Android

## 前置要求

### 必需软件

1. **Node.js**: 版本 ^20.19.0 或 >=22.12.0
2. **Java Development Kit (JDK)**: 版本 17 或更高
3. **Android Studio**: 最新稳定版
4. **Android SDK**: API Level 34 (Android 14) 或更高

### 环境变量配置

确保以下环境变量已正确配置：

```bash
JAVA_HOME=<JDK安装路径>
ANDROID_HOME=<Android SDK安装路径>
ANDROID_SDK_ROOT=<Android SDK安装路径>
```

## 项目结构

```
qimen-vue-app/
├── android/              # Android 原生项目
│   ├── app/
│   │   ├── src/
│   │   │   └── main/
│   │   │       ├── java/com/qimen9gong/app/
│   │   │       │   └── MainActivity.java
│   │   │       └── res/
│   │   │           └── values/
│   │   │               └── strings.xml
│   │   └── build.gradle
│   └── build.gradle
├── dist/                 # Vue 构建输出目录
├── src/                  # Vue 源代码
├── capacitor.config.ts   # Capacitor 配置文件
└── package.json          # 项目依赖和脚本
```

## 开发流程

### 1. 安装依赖

```bash
npm install
```

### 2. 开发模式

启动 Vue 开发服务器：

```bash
npm run dev
```

### 3. 构建 Android 应用

#### 方式一：使用 npm 脚本（推荐）

```bash
npm run android:build
```

这个命令会自动执行以下步骤：
1. 构建 Vue 应用到 `dist` 目录
2. 同步文件到 Android 项目

#### 方式二：手动执行

```bash
npm run build
npx cap sync android
```

### 4. 在 Android Studio 中打开项目

```bash
npm run android:open
```

这会在 Android Studio 中打开 Android 项目。

### 5. 运行应用

#### 在连接的设备上运行

```bash
npm run android:run
```

#### 在 Android Studio 中运行

1. 在 Android Studio 中打开项目
2. 连接 Android 设备或启动模拟器
3. 点击 Run 按钮（绿色三角形）或按 `Shift + F10`

## 构建发布版本

### 1. 构建 Vue 生产版本

```bash
npm run build
```

### 2. 同步到 Android

```bash
npx cap sync android
```

### 3. 在 Android Studio 中构建 APK

1. 打开 Android Studio 项目：`npm run android:open`
2. 选择 `Build > Build Bundle(s) / APK(s) > Build APK(s)`
3. 构建完成后，点击通知中的 "locate" 查找 APK 文件

APK 文件位置：`android/app/build/outputs/apk/debug/app-debug.apk`

### 4. 构建签名的发布版本

1. 在 Android Studio 中：`Build > Generate Signed Bundle / APK`
2. 选择 APK
3. 创建或选择密钥库（keystore）
4. 选择 release 构建类型
5. 完成签名配置

## 应用配置

### 应用信息

- **应用名称**: 奇门遁甲
- **包名**: com.qimen9gong.app
- **版本**: 1.0 (versionCode: 1)

### 修改应用信息

#### 修改应用名称

编辑 `android/app/src/main/res/values/strings.xml`:

```xml
<string name="app_name">你的应用名称</string>
```

#### 修改包名

1. 编辑 `capacitor.config.ts`:
```typescript
appId: 'com.yourcompany.app'
```

2. 编辑 `android/app/build.gradle`:
```gradle
applicationId "com.yourcompany.app"
```

3. 重新同步：
```bash
npx cap sync android
```

#### 修改版本号

编辑 `android/app/build.gradle`:

```gradle
versionCode 2
versionName "1.1"
```

## 常用命令

| 命令 | 说明 |
|------|------|
| `npm run dev` | 启动 Vue 开发服务器 |
| `npm run build` | 构建 Vue 应用 |
| `npm run android:build` | 构建并同步到 Android |
| `npm run android:open` | 在 Android Studio 中打开 |
| `npm run android:run` | 在连接的设备上运行 |
| `npx cap sync android` | 同步文件到 Android 项目 |
| `npx cap copy android` | 仅复制文件（不更新插件） |

## 故障排除

### 问题：构建失败 - 找不到 Android SDK

**解决方案**：
1. 确保 `ANDROID_HOME` 环境变量已设置
2. 在 Android Studio 中安装所需的 SDK 版本
3. 运行 `npx cap doctor` 检查环境配置

### 问题：应用无法启动

**解决方案**：
1. 检查 `dist` 目录是否存在且包含构建文件
2. 运行 `npx cap sync android` 重新同步
3. 清理 Android 项目：在 Android Studio 中 `Build > Clean Project`

### 问题：Java 版本不兼容

**解决方案**：
1. 确保使用 JDK 17 或更高版本
2. 检查 `JAVA_HOME` 指向正确的 JDK 版本
3. 运行 `java -version` 验证版本

### 问题：Gradle 构建失败

**解决方案**：
1. 清理 Gradle 缓存：`android/gradlew clean`
2. 删除 `android/.gradle` 目录
3. 重新构建项目

## 添加原生功能

### 安装 Capacitor 插件

```bash
npm install @capacitor/camera
npx cap sync android
```

### 使用原生 API

```typescript
import { Camera } from '@capacitor/camera';

async function takePicture() {
  const image = await Camera.getPhoto({
    quality: 90,
    allowEditing: false,
    resultType: 'base64'
  });
  // 处理图片
}
```

## 性能优化建议

1. **代码分割**: 使用动态导入减少初始加载时间
2. **资源优化**: 压缩图片和字体文件
3. **缓存策略**: 实现适当的缓存机制
4. **懒加载**: 对路由和组件使用懒加载

## 安全建议

1. **代码混淆**: 在发布版本中启用 ProGuard/R8
2. **HTTPS**: 确保所有网络请求使用 HTTPS
3. **权限管理**: 仅请求必要的权限
4. **密钥保护**: 妥善保管签名密钥库

## 参考资源

- [Capacitor 官方文档](https://capacitorjs.com/)
- [Vue 3 官方文档](https://vuejs.org/)
- [Android 开发者指南](https://developer.android.com/)

## 许可证

本项目遵循项目的许可证协议。