# 🔍 调试检查清单

## 如果所有角色都进入 403 页面

### 步骤 1: 检查调试面板

**位置：** 登录后页面右下角

**检查项：**
```
┌─────────────────────────────────┐
│ 🐞 调试面板 - 第二阶段测试        │
├─────────────────────────────────┤
│ 登录状态: [已登录/未登录]         │
│ 用户名: [显示用户名]             │
│ 当前企业: [显示企业名]            │
│ 当前角色: [显示角色]             │
│                                 │
│ 🔽 权限列表 (?)  ← 重点检查这里   │
└─────────────────────────────────┘
```

**✅ 正常情况：**
- super_admin: 权限数 = 18
- admin: 权限数 = 15
- employee: 权限数 = 6

**❌ 异常情况：**
- 权限数 = 0
- 显示"没有权限！这可能是问题所在"

---

### 步骤 2: 展开权限列表

点击"权限列表 (X)"展开，查看具体权限：

**✅ 应该包含：**
```
✅ dashboard:view
✅ meetingRoom:view
✅ booking:view
... (更多权限)
```

**❌ 如果为空或只有 0-2 个权限：**
说明登录 API 返回的权限数据有问题。

---

### 步骤 3: 浏览器控制台检查

**打开方式：**
- Windows/Linux: `F12` 或 `Ctrl + Shift + I`
- Mac: `Cmd + Option + I`

**检查项：**
1. 切换到 `Console` 标签
2. 查看是否有红色错误信息
3. 搜索关键词：`permission`, `403`, `route`

**常见错误：**
```javascript
// ❌ 权限检查失败
Error: Required permission 'dashboard:view' not found

// ❌ 路由配置错误
Warning: Route path mismatch
```

---

### 步骤 4: localStorage 检查

**打开方式：**
`F12` → `Application` 标签 → `Local Storage`

**检查项：**
```
localStorage
  └─ http://localhost:5173
      └─ auth-storage
```

**点击 `auth-storage`，查看值：**
```json
{
  "state": {
    "token": "mock-token-...",
    "user": { "id": "...", "name": "..." },
    "currentTenant": {
      "id": "...",
      "name": "...",
      "role": "...",
      "permissions": [        ← 检查这个数组
        "dashboard:view",
        "meetingRoom:view",
        ...
      ]
    },
    "permissions": [          ← 或者检查这个数组
      "dashboard:view",
      ...
    ]
  }
}
```

**✅ 正常：** `permissions` 数组有多个权限字符串  
**❌ 异常：** `permissions: []` 或不存在

---

## 如果 403 页面点击按钮后循环

### 原因分析

```
用户点击"回到首页" 
  → navigate('/dashboard')
  → TenantPrivateRoute 检查权限
  → 没有 'dashboard:view' 权限
  → 跳转 /403
  → 🔄 循环
```

### 检查步骤

1. **查看调试面板权限列表**
   ```
   ✅ 应该包含: dashboard:view
   ❌ 如果没有: 权限配置有问题
   ```

2. **检查 Forbidden403.jsx**
   ```javascript
   // ✅ 应该使用智能跳转
   const getFirstAvailablePage = () => {
     const menus = getMenusByPermissions(permissions);
     return menus[0]?.path || '/dashboard';
   };
   ```

3. **验证修复**
   - 退出登录
   - 使用 `employee` 重新登录
   - 访问 `/members` → 应跳转 403
   - 点击"回到首页" → 应跳转 `/dashboard`（不循环）

---

## 浏览器网络请求检查

**打开方式：**
`F12` → `Network` 标签

### 检查登录请求

**操作：** 清空网络日志，重新登录

**查找请求：** 搜索 `login` 或者看 XHR/Fetch 类型

**点击请求，查看响应：**
```json
{
  "code": 200,
  "data": {
    "token": "...",
    "user": { ... },
    "tenant": {
      "id": "...",
      "role": "employee",
      "permissions": [        ← 检查这里
        "dashboard:view",
        "meetingRoom:view",
        "booking:view",
        ...
      ]
    },
    "permissions": [ ... ],   ← 或这里
    "menus": [ ... ]
  }
}
```

**✅ 正常：** 有 `permissions` 数组且不为空  
**❌ 异常：** `permissions` 为空或不存在

---

## 常见问题速查

| 症状 | 可能原因 | 检查项 | 解决方案 |
|------|---------|--------|---------|
| 所有角色都 403 | 权限列表为空 | 调试面板权限数 | 检查 API 返回数据 |
| 403 循环 | 没有 dashboard:view | 权限列表内容 | 添加基础权限 |
| 菜单不显示 | permissions 为空 | localStorage | 重新登录 |
| 路由不跳转 | React Router 错误 | 浏览器控制台 | 检查路由配置 |
| 调试面板不显示 | 未登录或组件未加载 | isAuthenticated | 检查 App.tsx |

---

## 详细错误信息收集模板

如需报告问题，请按此格式提供信息：

```markdown
### 🐛 问题描述
[简短描述问题，如："所有角色登录后都进入 403 页面"]

### 📝 测试账号
- 账号：
- 企业：
- 角色：

### 🔍 调试面板信息
- 登录状态：
- 权限列表数量：
- 权限列表内容（截图或复制文本）：

### 💻 浏览器控制台
- 是否有错误：是/否
- 错误信息：
```
[粘贴错误]
```

### 📦 localStorage
- auth-storage 内容（截图或复制）：
```json
[粘贴 JSON]
```

### 🌐 网络请求
- 登录响应数据（Response）：
```json
[粘贴 JSON]
```

### 📸 截图
[粘贴相关截图]

### 🔄 重现步骤
1. ...
2. ...
3. ...

### 🎯 预期行为
[描述应该发生什么]

### ❌ 实际行为
[描述实际发生了什么]
```

---

## ✅ 健康检查清单

在报告问题前，请先完成以下检查：

- [ ] 调试面板正常显示
- [ ] 调试面板能展开权限列表
- [ ] 浏览器控制台没有红色错误
- [ ] localStorage 有 auth-storage 数据
- [ ] 登录 API 返回了 permissions 字段
- [ ] 权限列表不为空
- [ ] 已尝试退出重新登录
- [ ] 已尝试清空浏览器缓存
- [ ] 已检查是否使用正确的测试账号

---

## 🚨 紧急排查 - 30秒快速诊断

```bash
1. 登录后打开调试面板
   ↓
2. 查看"权限列表"数量
   ↓
3. 如果 = 0 → API 数据问题
   如果 > 0 → 路由或守卫问题
   ↓
4. 打开浏览器控制台（F12）
   ↓
5. 是否有红色错误？
   是 → 复制错误信息报告
   否 → 继续下一步
   ↓
6. 检查 localStorage auth-storage
   ↓
7. permissions 字段是否存在且不为空？
   是 → 路由配置问题
   否 → API 返回数据问题
```

---

## 💡 提示

- 大部分问题都能通过调试面板快速定位
- 权限列表为 0 通常是 API 数据问题
- 403 循环通常是缺少 dashboard:view 权限
- 如果完全卡住，提供完整的调试面板截图即可

**准备好开始测试了吗？** 🚀
