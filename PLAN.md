# TypeScript 类型检查与 SDK 正确性修复计划

## 背景

运行 `npx tsc --noEmit` 发现两类问题：

1. **类型导入错误** - 需要使用 `import type` 语法（verbatimModuleSyntax）
2. **SDK API 使用错误** - 传递普通对象而非 SDK 模型实例，且缺少必需字段
3. **SDK 类型缺失** - `@alicloud/openapi-client` 未安装

## 问题分析

### 类型导入错误
所有 `type` 导入需要改为 `import type { X }` 或 `import { type X }` 格式。

### SDK API 错误
`@alicloud/eci20180808` 的 SDK 模型继承自 `$dara.Model`，需要：
1. 实例化正确的请求类（`new CreateContainerGroupRequest({...})`）
2. 或者直接传入符合接口的对象（SDK 会自动转换）

查看 SDK 源码，`CreateContainerGroupRequest` 构造函数接受 `map?: { [key: string]: any }`，所以可以直接传对象。

**真正问题**：SDK 期望 `regionId` 是必需的，但代码传的对象可能结构不对。

### 修复策略
1. 移除未使用的 `@alicloud/openapi-client` 导入
2. 修正类型导入语法
3. 修复 `deleteContainerGroup` 的参数问题（containerGroupId 可能为 undefined）
4. 修复 `logs.ts` 的参数问题
5. 修复 `create.ts` 的隐式 any 类型
6. 修复 `app.tsx` 的 undefined 检查

## 实施阶段

### Phase 1: 类型导入修复
1. 修复 `src/commands/init.ts` - type-only import
2. 修复 `src/commands/list.ts` - type-only import
3. 修复 `src/config/loader.ts` - type-only import
4. 修复 `src/sdk/eci.ts` - type-only import

### Phase 2: SDK 调用修复
5. 修复 `src/sdk/eci.ts` - 移除未使用的 import，修复参数结构
6. 修复 `src/commands/create.ts` - 参数类型
7. 修复 `src/commands/delete.ts` - containerGroupId 可能为 undefined
8. 修复 `src/commands/logs.ts` - containerGroupId 可能为 undefined

### Phase 3: UI 修复
9. 修复 `src/tui/app.tsx` - undefined 检查

### Phase 4: 验证
10. 运行 `npx tsc --noEmit` 确认无错误