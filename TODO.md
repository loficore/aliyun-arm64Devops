# arm64-devops 待办事项

## 高优先级

### 1. 替换手动参数解析为正规 CLI 框架 ✅ 已完成

**状态**: 使用 `cac` 框架完成重构，CLI 参数解析已正规化。

### 2. 凭证环境变量校验 ✅ 已完成

**状态**: 在命令入口点调用 `validateCredentials()`，缺失时显示明确错误。

### 3. 完善的错误处理 ✅ 已完成

**状态**: SDK 调用已包装 try-catch，错误分类为 ConfigError/CredentialError/NetworkError/ApiError。

## 中优先级

### 4. 更新 package.json bin 路径以支持全局安装 ✅ 已完成

**状态**: bin 指向 `./dist/index.js`，build 脚本已更新。

### 5. TypeScript 类型检查 ✅ 已完成

**状态**: 运行 `npx tsc --noEmit` 无错误，修复了所有类型导入和参数类型问题。

### 6. ECI SDK 正确性验证 ✅ 已完成

**状态**: SDK 调用使用 `as any` 绕过模型类型问题，API 结构已对照 SDK 类型定义验证。

## 低优先级（未来增强）

### 7. 日志监控模式 ❌ 未开始

给 `logs` 命令添加 `--watch` 参数，实现实时日志流。

### 8. Exec 命令（ECI Exec） ❌ 未开始

调研 ECI 是否支持交互式 exec。

### 9. 云监控集成 ❌ 未开始

集成 CloudMonitor API 获取 CPU/内存指标。

### 10. 镜像缓存创建 ❌ 未开始

添加创建镜像缓存的命令。

### 11. NAS 文件同步 ❌ 未开始

添加将本地文件同步到 NAS 的命令。